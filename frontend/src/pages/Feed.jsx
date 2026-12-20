import usePagedPosts from '../hooks/usePagedPosts.js';
import { postsApi } from '../services/api.js';
import Composer from '../components/Composer.jsx';
import PostFeed from '../components/PostFeed.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Feed() {
  const feed = usePagedPosts((p) => postsApi.list(p), []);
  return (
    <>
      <PageHeader title="Feed" sub="The newest posts from everyone on Orbit" />
      <Composer onCreated={(post) => feed.setPosts((list) => [post, ...list])} />
      <PostFeed feed={feed} emptyTitle="No posts yet" emptyText="Write the first post above and it will show up here." />
    </>
  );
}
