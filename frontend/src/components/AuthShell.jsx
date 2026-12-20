import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Logo from './Logo.jsx';

export function AuthShell({ title, sub, children, footer }) {
  return (
    <div className="auth">
      <section className="auth-hero" aria-hidden="true">
        <div className="orbits"><i /><i /><i /><b /></div>
        <Logo size={44} />
        <h2>Share what you're doing. See what everyone else is up to.</h2>
      </section>
      <section className="auth-panel">
        <div className="auth-box">
          <div className="auth-mobile-logo"><Logo /></div>
          <h1>{title}</h1>
          <p className="muted">{sub}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </section>
    </div>
  );
}

export function Field({ label, error, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input type={isPw && show ? 'text' : type} aria-invalid={!!error} {...props} />
        {isPw && (
          <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
