import { AlertCircle, Inbox } from 'lucide-react';

export const Loader = ({ label = 'Loading…' }) => (
  <div className="state" role="status">
    <span className="spinner" />
    <p>{label}</p>
  </div>
);

export const Empty = ({ title, text, children }) => (
  <div className="state card">
    <Inbox size={34} className="muted" />
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {children}
  </div>
);

export const ErrorState = ({ message, retry }) => (
  <div className="state card">
    <AlertCircle size={34} className="danger" />
    <h3>Something went wrong</h3>
    <p>{message}</p>
    {retry && <button className="btn" onClick={retry}>Try again</button>}
  </div>
);
