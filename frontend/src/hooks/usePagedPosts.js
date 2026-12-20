import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from '../services/api.js';

// Loads page 1 whenever `deps` change; loadMore appends the next page.
export default function usePagedPosts(fetcher, deps = []) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;
  const seq = useRef(0);

  const load = useCallback(async (p) => {
    const id = ++seq.current;
    p === 1 ? setLoading(true) : setMore(true);
    setError('');
    try {
      const d = await fetchRef.current(p);
      if (id !== seq.current) return;
      setPosts((prev) => (p === 1 ? d.posts : [...prev, ...d.posts]));
      setPage(p);
      setPages(d.pages || 1);
    } catch (e) {
      if (id === seq.current) setError(errMsg(e));
    } finally {
      if (id === seq.current) { setLoading(false); setMore(false); }
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); }, deps);

  return { posts, setPosts, loading, more, error, hasMore: page < pages, loadMore: () => load(page + 1), reload: () => load(1) };
}
