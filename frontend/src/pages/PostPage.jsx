import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { postsApi, errMsg } from '../services/api.js';
import PostCard from '../components/PostCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { ErrorState, Loader } from '../components/States.jsx';

export default function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setPost(null);
    setError('');
    postsApi.one(id).then((d) => setPost(d.post)).catch((e) => setError(errMsg(e)));
  }, [id]);

  return (
    <>
      <PageHeader title="Post" sub="Shared from Orbit Social"><Link className="btn ghost sm" to="/feed">Back to feed</Link></PageHeader>
      {error ? <ErrorState message={error} /> : !post ? <Loader /> : <PostCard post={post} onChange={setPost} onDelete={() => navigate('/feed')} startOpen />}
    </>
  );
}
