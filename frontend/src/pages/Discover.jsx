import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import usePagedPosts from '../hooks/usePagedPosts.js';
import { discoverApi, errMsg } from '../services/api.js';
import PostFeed from '../components/PostFeed.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import { Loader } from '../components/States.jsx';

export default function Discover() {
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');

  // Debounce typing so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  useEffect(() => {
    let live = true;
    setUsersLoading(true);
    setUsersError('');
    discoverApi.users(q).then((d) => live && setUsers(d.users)).catch((e) => live && setUsersError(errMsg(e))).finally(() => live && setUsersLoading(false));
    return () => { live = false; };
  }, [q]);

  const feed = usePagedPosts((p) => discoverApi.posts(q, p), [q]);

  return (
    <>
      <PageHeader title="Discover" sub="Search people and posts across Orbit" />
      <div className="search">
        <Search size={18} />
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search by username or post text" aria-label="Search" />
        {input && <button className="icon-btn" onClick={() => setInput('')} aria-label="Clear search"><X size={18} /></button>}
      </div>

      <h2 className="section">{q ? `People matching "${q}"` : 'New members'}</h2>
      {usersLoading ? <Loader label="Searching people…" /> : usersError ? <p className="field-error">{usersError}</p> : users.length === 0 ? (
        <p className="muted pad">No people found{q ? ` for "${q}"` : ''}.</p>
      ) : (
        <div className="people">
          {users.map((u) => (
            <Link key={u._id} to={`/profile/${u._id}`} className="card person">
              <Avatar user={u} size={46} link={false} />
              <strong>{u.username}</strong>
              <small className="muted">{u.postCount} {u.postCount === 1 ? 'post' : 'posts'}</small>
            </Link>
          ))}
        </div>
      )}

      <h2 className="section">{q ? `Posts matching "${q}"` : 'Recent public posts'}</h2>
      <PostFeed feed={feed} emptyTitle={q ? 'No posts found' : 'No posts yet'} emptyText={q ? 'Try a different word or a username.' : 'Posts will appear here once people start sharing.'} />
      {q && <button className="btn ghost center" onClick={() => setInput('')}>Clear search</button>}
    </>
  );
}
