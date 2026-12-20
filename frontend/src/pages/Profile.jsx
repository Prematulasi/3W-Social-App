import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Camera, Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePagedPosts from '../hooks/usePagedPosts.js';
import { errMsg, usersApi } from '../services/api.js';
import { validateImage } from '../utils/format.js';
import Avatar from '../components/Avatar.jsx';
import PostFeed from '../components/PostFeed.jsx';
import { ErrorState, Loader } from '../components/States.jsx';

export default function Profile() {
  const { id: param } = useParams();
  const { user: me, updateUser } = useAuth();
  const toast = useToast();
  const id = param || me._id;
  const isOwn = id === me._id;

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const feed = usePagedPosts(async (p) => {
    try {
      const d = await usersApi.get(id, p);
      if (p === 1) { setProfile({ user: d.user, stats: d.stats }); setLoadError(''); }
      return d;
    } catch (e) {
      if (p === 1) setLoadError(errMsg(e));
      throw e;
    }
  }, [id]);

  useEffect(() => { setProfile(null); setEditing(false); }, [id]);
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (loadError) return <ErrorState message={loadError} />;
  if (!profile) return <Loader label="Loading profile…" />;
  const { user, stats } = profile;

  const startEdit = () => { setUsername(user.username); setFile(null); setEditing(true); };

  const pickFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const problem = validateImage(f);
    problem ? toast.error(problem) : setFile(f);
    e.target.value = '';
  };

  const save = async (e) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return toast.error('Username must be 3-20 characters: letters, numbers or underscores');
    if (username === user.username && !file) return setEditing(false);
    const form = new FormData();
    form.append('username', username);
    if (file) form.append('image', file);
    setSaving(true);
    try {
      const d = await usersApi.update(form);
      updateUser(d.user);
      setProfile((p) => ({ ...p, user: { ...p.user, username: d.user.username, profileImage: d.user.profileImage } }));
      feed.reload();
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const shown = isOwn ? { ...user, ...me } : user;

  return (
    <>
      <section className="card profile">
        <div className="profile-avatar">
          <Avatar user={editing && preview ? { ...shown, profileImage: preview } : shown} size={96} link={false} />
          {editing && (
            <>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={pickFile} />
              <button type="button" className="icon-btn floating cam" onClick={() => fileRef.current.click()} aria-label="Change profile picture"><Camera size={16} /></button>
            </>
          )}
        </div>

        <div className="grow">
          {editing ? (
            <form className="edit" onSubmit={save}>
              <label className="field">
                <span>Username</span>
                <div className="input-wrap"><input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} /></div>
              </label>
              <div className="row">
                <button className="btn sm" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
                <button type="button" className="btn ghost sm" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h1>{shown.username}</h1>
              {isOwn && shown.email && <p className="muted">{shown.email}</p>}
              <p className="muted small">Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
              {isOwn && <button className="btn ghost sm" onClick={startEdit}><Pencil size={15} /> Edit profile</button>}
            </>
          )}
        </div>

        <div className="profile-stats">
          <div><strong>{stats.totalPosts}</strong><span>Posts</span></div>
          <div><strong>{stats.totalLikes}</strong><span>Likes received</span></div>
        </div>
      </section>

      <h2 className="section">{isOwn ? 'Your posts' : `Posts by ${user.username}`}</h2>
      <PostFeed
        feed={feed}
        onDeleted={() => setProfile((p) => ({ ...p, stats: { ...p.stats, totalPosts: p.stats.totalPosts - 1 } }))}
        emptyTitle={isOwn ? "You haven't posted yet" : 'No posts yet'}
        emptyText={isOwn ? 'Share something from the Feed and it will appear here.' : `${user.username} hasn't shared anything yet.`}
      />
    </>
  );
}
