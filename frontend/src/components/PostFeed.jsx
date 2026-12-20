import PostCard from './PostCard.jsx';
import { Empty, ErrorState, Loader } from './States.jsx';

export default function PostFeed({ feed, emptyTitle, emptyText, onDeleted }) {
  const { posts, setPosts, loading, more, error, hasMore, loadMore, reload } = feed;

  const change = (p) => setPosts((list) => list.map((x) => (x._id === p._id ? p : x)));
  const del = (id) => {
    setPosts((list) => list.filter((x) => x._id !== id));
    onDeleted?.(id);
  };

  if (loading) return <Loader label="Loading posts…" />;
  if (error && !posts.length) return <ErrorState message={error} retry={reload} />;
  if (!posts.length) return <Empty title={emptyTitle} text={emptyText} />;

  return (
    <div className="stack">
      {posts.map((p) => <PostCard key={p._id} post={p} onChange={change} onDelete={del} />)}
      {error && <p className="field-error">{error}</p>}
      {hasMore && <button className="btn ghost center" onClick={loadMore} disabled={more}>{more ? 'Loading…' : 'Load more'}</button>}
    </div>
  );
}
