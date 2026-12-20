import { Link } from 'react-router-dom';

const hues = [215, 250, 275, 190, 320, 160];

export default function Avatar({ user, size = 42, link = true }) {
  const name = user?.username || '?';
  const hue = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  const inner = user?.profileImage ? (
    <img src={user.profileImage} alt={name} className="avatar" style={{ width: size, height: size }} />
  ) : (
    <span className="avatar fallback" style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg,hsl(${hue} 80% 55%),hsl(${hue + 40} 70% 45%))` }} aria-label={name}>
      {name[0].toUpperCase()}
    </span>
  );
  return link && user?._id ? <Link to={`/profile/${user._id}`} aria-label={`${name}'s profile`}>{inner}</Link> : inner;
}
