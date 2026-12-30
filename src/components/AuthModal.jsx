import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function AuthModal() {
  const { authOpen, setAuthOpen, authReason, login, register, showToast } = useShop();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpHint, setOtpHint] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (authOpen && mode === 'forgot') loadCaptcha();
  }, [authOpen, mode]);

  useEffect(() => {
    if (authOpen) {
      setMode('login');
      setOtpHint('');
    }
  }, [authOpen]);

  async function loadCaptcha() {
    try {
      const data = await api('auth/captcha');
      setCaptcha(data);
    } catch (err) {
      showToast(err.message);
    }
  }

  if (!authOpen) return null;

  async function onLogin(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setBusy(true);
    try {
      const go = await login({ email: fd.get('email'), password: fd.get('password') });
      if (go) navigate(go);
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onRegister(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setBusy(true);
    try {
      const go = await register({
        name: fd.get('name'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        password: fd.get('password'),
        dob: fd.get('dob') || '',
        referral_code: fd.get('referral_code') || sessionStorage.getItem('vijis_ref') || '',
      });
      if (go) navigate(go);
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onForgot(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setBusy(true);
    try {
      const data = await api('auth/forgot', {
        method: 'POST',
        body: {
          email: fd.get('email'),
          captcha_id: captcha?.captcha_id,
          captcha: fd.get('captcha'),
        },
      });
      setForgotEmail(fd.get('email'));
      setOtpHint(data.debug_otp ? 'OTP: ' + data.debug_otp : data.message);
      showToast(data.message);
      setMode('reset');
    } catch (err) {
      showToast(err.message);
      loadCaptcha();
    } finally {
      setBusy(false);
    }
  }

  async function onReset(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setBusy(true);
    try {
      const data = await api('auth/reset', {
        method: 'POST',
        body: { email: forgotEmail, otp: fd.get('otp'), password: fd.get('password') },
      });
      showToast(data.message);
      setMode('login');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  const titles = { login: 'Login', register: 'Create account', forgot: 'Forgot password', reset: 'Enter OTP' };

  return (
    <div className="modal-back" onClick={(e) => { if (e.target === e.currentTarget) setAuthOpen(false); }}>
      <div className="modal">
        <button className="close" type="button" onClick={() => setAuthOpen(false)}>×</button>
        <h2>{titles[mode]}</h2>
        <p className="note">{mode === 'login' ? authReason : mode === 'forgot' ? 'We will email a 6-digit OTP after captcha.' : mode === 'reset' ? otpHint : 'New users get coupon NEWUSER on first order.'}</p>

        {mode === 'login' && (
          <form className="form" onSubmit={onLogin}>
            <input name="email" type="email" required placeholder="Email" />
            <input name="password" type="password" required placeholder="Password" />
            <button className="btn" disabled={busy} type="submit">Login</button>
          </form>
        )}
        {mode === 'register' && (
          <form className="form" onSubmit={onRegister}>
            <input name="name" required placeholder="Full name" />
            <input name="email" type="email" required placeholder="Email" />
            <input name="phone" required placeholder="Phone / WhatsApp" />
            <label className="note" style={{ margin: 0 }}>Date of birth (for birthday offer)</label>
            <input name="dob" type="date" />
            <input name="password" type="password" required minLength={6} placeholder="Password (6+)" />
            <input name="referral_code" placeholder="Referral code (optional)" defaultValue={sessionStorage.getItem('vijis_ref') || ''} />
            <button className="btn" disabled={busy} type="submit">Register</button>
          </form>
        )}
        {mode === 'forgot' && (
          <form className="form" onSubmit={onForgot}>
            <input name="email" type="email" required placeholder="Registered email" />
            <div className="captcha-row">
              {captcha?.image ? <img src={captcha.image} alt="captcha" /> : <span>Loading…</span>}
              <button className="btn ghost" type="button" style={{ flex: 'none', padding: '8px 12px' }} onClick={loadCaptcha}>↻</button>
            </div>
            <input name="captcha" required placeholder="Enter captcha" autoComplete="off" />
            <button className="btn" disabled={busy} type="submit">Send OTP</button>
          </form>
        )}
        {mode === 'reset' && (
          <form className="form" onSubmit={onReset}>
            <input name="otp" required inputMode="numeric" maxLength={6} placeholder="6-digit OTP" />
            <input name="password" type="password" required minLength={6} placeholder="New password (6+)" />
            <button className="btn" disabled={busy} type="submit">Update password</button>
          </form>
        )}

        {mode === 'login' && (
          <>
            <p className="switch">If not registered, <button type="button" onClick={() => setMode('register')}>click here</button></p>
            <p className="switch">Forgot password? <button type="button" onClick={() => setMode('forgot')}>Reset with email OTP</button></p>
          </>
        )}
        {mode === 'register' && (
          <p className="switch">Already have an account? <button type="button" onClick={() => setMode('login')}>Login</button></p>
        )}
        {(mode === 'forgot' || mode === 'reset') && (
          <p className="switch"><button type="button" onClick={() => setMode('login')}>Back to login</button></p>
        )}
      </div>
    </div>
  );
}
