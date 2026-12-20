import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import { Loader } from './components/States.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Feed from './pages/Feed.jsx';
import Discover from './pages/Discover.jsx';
import Community from './pages/Community.jsx';
import Profile from './pages/Profile.jsx';
import PostPage from './pages/PostPage.jsx';

function Private() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="splash"><Loader label="Loading Orbit…" /></div>;
  return user ? <Layout /> : <Navigate to="/login" replace state={{ from: location }} />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash"><Loader label="Loading Orbit…" /></div>;
  return user ? <Navigate to="/feed" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
      <Route element={<Private />}>
        <Route path="/feed" element={<Feed />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/community" element={<Community />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/post/:id" element={<PostPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  );
}
