import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errMsg, postsApi } from '../services/api.js';
import { validateImage } from '../utils/format.js';
import Avatar from './Avatar.jsx';

const MAX = 1000;

export default function Composer({ onCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const problem = validateImage(f);
    if (problem) toast.error(problem);
    else setFile(f);
    e.target.value = '';
  };

  const canPublish = (text.trim() || file) && !busy;

  const submit = async (e) => {
    e.preventDefault();
    if (!canPublish) return;
    const form = new FormData();
    form.append('text', text.trim());
    if (file) form.append('image', file);
    setBusy(true);
    try {
      const { post } = await postsApi.create(form);
      onCreated(post);
      setText('');
      setFile(null);
      toast.success('Post published');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-top">
        <Avatar user={user} />
        <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, MAX))} placeholder={`What's on your mind, ${user.username}?`} rows={3} aria-label="Post text" />
      </div>
      {preview && (
        <div className="preview">
          <img src={preview} alt="Selected upload preview" />
          <button type="button" className="icon-btn floating" onClick={() => setFile(null)} aria-label="Remove image"><X size={18} /></button>
        </div>
      )}
      <div className="composer-bar">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={pick} />
        <button type="button" className="btn ghost sm" onClick={() => fileRef.current.click()}><ImagePlus size={17} /> Add image</button>
        <span className={`counter${text.length > MAX - 100 ? ' warn' : ''}`}>{text.length}/{MAX}</span>
        <button className="btn" disabled={!canPublish}><Send size={16} /> {busy ? 'Publishing…' : 'Publish'}</button>
      </div>
    </form>
  );
}
