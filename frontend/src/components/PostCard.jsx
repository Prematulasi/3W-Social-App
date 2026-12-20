import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Link2, MessageCircle, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errMsg, postsApi } from '../services/api.js';
import { fullDate, timeAgo } from '../utils/format.js';
import Avatar from './Avatar.jsx';
import ConfirmModal from './ConfirmModal.jsx';

export default function PostCard({ post, onChange, onDelete, startOpen = false }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(startOpen);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [liking, setLiking] = useState(false);

  const liked = post.likes.some((l) => String(l.user) === me._id);
  const isOwner = post.user?._id === me._id;

  const toggleLike = async () => {
    if (liking) return;
    setLiking(true);
    // Optimistic update, reconciled with the server response.
    const optimistic = { ...post, likes: liked ? post.likes.filter((l) => String(l.user) !== me._id) : [...post.likes, { user: me._id, username: me.username }] };
    onChange(optimistic);
    try {
      const { post: fresh } = await postsApi.like(post._id);
      onChange(fresh);
    } catch (e) {
      onChange(post);
      toast.error(errMsg(e));
    } finally {
      setLiking(false);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const { post: fresh } = await postsApi.comment(post._id, text.trim());
      onChange(fresh);
      setText('');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Post link copied');
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await postsApi.remove(post._id);
      toast.success('Post deleted');
      onDelete(post._id);
    } catch (e) {
      toast.error(errMsg(e));
      setDeleting(false);
      setConfirm(false);
    }
  };

  return (
    <article className="card post">
      <header className="post-head">
        <Avatar user={post.user || { username: post.username }} />
        <div className="grow">
          <Link to={post.user ? `/profile/${post.user._id}` : '#'} className="post-user">{post.username}</Link>
          <Link to={`/post/${post._id}`} className="post-time" title={fullDate(post.createdAt)}>{timeAgo(post.createdAt)}</Link>
        </div>
        {isOwner && (
          <button className="icon-btn" onClick={() => setConfirm(true)} aria-label="Delete post" title="Delete post">
            <Trash2 size={18} />
          </button>
        )}
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.imageUrl && <img className="post-img" src={post.imageUrl} alt="Attached to post" loading="lazy" />}

      <footer className="post-actions">
        <button className={`action${liked ? ' liked' : ''}`} onClick={toggleLike} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}>
          <Heart size={19} fill={liked ? 'currentColor' : 'none'} /> {post.likes.length}
        </button>
        <button className={`action${open ? ' on' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Comments">
          <MessageCircle size={19} /> {post.comments.length}
        </button>
        <button className="action push" onClick={share} aria-label="Copy post link">
          <Link2 size={19} /> Share
        </button>
      </footer>

      {open && (
        <section className="comments">
          {post.comments.length === 0 && <p className="muted small">No comments yet. Start the conversation.</p>}
          {post.comments.map((c) => (
            <div className="comment" key={c._id}>
              <Avatar user={c.user && c.user._id ? c.user : { username: c.username }} size={30} />
              <div className="bubble">
                <div>
                  <strong>{c.username}</strong> <small className="muted" title={fullDate(c.createdAt)}>{timeAgo(c.createdAt)}</small>
                </div>
                <p>{c.text}</p>
              </div>
            </div>
          ))}
          <form className="comment-form" onSubmit={submitComment}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Write a comment" aria-label="Write a comment" />
            <button className="btn sm" disabled={!text.trim() || sending}><Send size={16} /> {sending ? 'Sending' : 'Reply'}</button>
          </form>
        </section>
      )}

      {confirm && <ConfirmModal title="Delete this post?" text="This permanently removes the post, its likes and comments." busy={deleting} onConfirm={remove} onCancel={() => setConfirm(false)} />}
    </article>
  );
}
