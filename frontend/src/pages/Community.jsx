import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, MessageSquare, Clock } from 'lucide-react';
import usePagedPosts from '../hooks/usePagedPosts.js';
import { communityApi } from '../services/api.js';
import PostFeed from '../components/PostFeed.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { timeAgo } from '../utils/format.js';

const tabs = [
  { id: 'latest', label: 'Latest' },
  { id: 'liked', label: 'Most liked' },
  { id: 'commented', label: 'Most commented' },
];

const empties = {
  latest: ['No community posts yet', 'Posts from every member will gather here.'],
  liked: ['No liked posts yet', 'Like a post and it will start climbing this list.'],
  commented: ['No discussions yet', 'Comment on a post to start one.'],
};

export default function Community() {
  const [tab, setTab] = useState('latest');
  const [side, setSide] = useState(null);

  const feed = usePagedPosts(
    async (p) => {
      if (tab !== 'latest') return communityApi.ranked(tab);
      const d = await communityApi.overview(p);
      if (p === 1) setSide({ stats: d.stats, discussions: d.discussions, activity: d.activity });
      return d;
    },
    [tab]
  );

  return (
    <>
      <PageHeader title="Community" sub="What the whole network is talking about" />
      {side && (
        <div className="stats">
          {[['Members', side.stats.members], ['Posts', side.stats.posts], ['Comments', side.stats.comments], ['Likes', side.stats.likes]].map(([k, v]) => (
            <div className="card stat" key={k}><strong>{v}</strong><span>{k}</span></div>
          ))}
        </div>
      )}

      <div className="community">
        <div>
          <div className="tabs" role="tablist">
            {tabs.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          <PostFeed key={tab} feed={feed} emptyTitle={empties[tab][0]} emptyText={empties[tab][1]} />
        </div>

        {side && (
          <aside className="side">
            <section className="card">
              <h3><Flame size={18} /> Active discussions</h3>
              {side.discussions.length === 0 ? <p className="muted small">No discussions yet. Comment on a post to start one.</p> : side.discussions.map((d) => (
                <Link to={`/post/${d._id}`} className="side-item" key={d._id}>
                  <span className="clip">{d.text || 'Photo post'}</span>
                  <small className="muted"><MessageSquare size={12} /> {d.commentCount} · {d.username} · {timeAgo(d.lastCommentAt)}</small>
                </Link>
              ))}
            </section>
            <section className="card">
              <h3><Clock size={18} /> Recent activity</h3>
              {side.activity.length === 0 ? <p className="muted small">Nothing has happened yet.</p> : side.activity.map((a, i) => (
                <Link to={`/post/${a.postId}`} className="side-item" key={i}>
                  <span className="clip"><strong>{a.username}</strong> {a.type === 'post' ? 'posted' : 'commented'}: {a.text}</span>
                  <small className="muted">{timeAgo(a.createdAt)}</small>
                </Link>
              ))}
            </section>
          </aside>
        )}
      </div>
    </>
  );
}
