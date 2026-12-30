import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';
import AccountNav from '../components/AccountNav.jsx';

export default function Account() {
  const { user, logout, refreshUser, showToast } = useShop();
  const [tab, setTab] = useState('profile');
  const navigate = useNavigate();

  async function saveProfile(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const data = await api('profile', { method: 'POST', body: Object.fromEntries(fd.entries()) });
      refreshUser(data.user);
      showToast('Profile saved');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api('profile/password', {
        method: 'POST',
        body: { current_password: fd.get('current_password'), password: fd.get('password') },
      });
      e.target.reset();
      showToast('Password changed');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function saveSettings(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const data = await api('profile/settings', {
        method: 'POST',
        body: {
          notify_email: fd.get('notify_email') ? 1 : 0,
          notify_offers: fd.get('notify_offers') ? 1 : 0,
          notify_whatsapp: fd.get('notify_whatsapp') ? 1 : 0,
        },
      });
      refreshUser(data.user);
      showToast('Settings saved');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <AuthGate reason="Login to view your account" go="/account">
      <div className="wrap">
        <h2>{user?.name}</h2>
        <p className="note">{user?.email} · {user?.phone}</p>
        <AccountNav />
        <div className="stat-row">
          <div className="stat-card"><small>Wallet</small><b>{rupee(user?.wallet_balance)}</b></div>
          <div className="stat-card"><small>Coins</small><b>{user?.coins || 0}</b></div>
          <div className="stat-card"><small>Referral</small><b>{user?.referral_code || '—'}</b></div>
        </div>
        {user?.birthday?.eligible && <p className="banner">{user.birthday.reason}</p>}
        {user?.is_first_order && <p className="banner">First order coupon: <strong>NEWUSER</strong> — ₹100 off on ₹499+</p>}

        <div className="tabs">
          {[['profile', 'Profile'], ['password', 'Change password'], ['settings', 'Settings']].map(([id, label]) => (
            <button key={id} className={'tab' + (tab === id ? ' active' : '')} type="button" onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>

        {tab === 'profile' && (
          <form className="form" onSubmit={saveProfile}>
            <input name="name" required defaultValue={user?.name || ''} placeholder="Full name" />
            <input type="email" value={user?.email || ''} disabled />
            <input name="phone" required defaultValue={user?.phone || ''} placeholder="Phone" />
            <label className="note" style={{ margin: 0 }}>Date of birth — birthday offer once per year in your birth month</label>
            <input name="dob" type="date" defaultValue={user?.dob || ''} />
            <textarea name="address" placeholder="Address" defaultValue={user?.address || ''} />
            <input name="city" placeholder="City" defaultValue={user?.city || ''} />
            <input name="state" placeholder="State" defaultValue={user?.state || ''} />
            <input name="pincode" placeholder="Pincode" defaultValue={user?.pincode || ''} />
            <button className="btn" type="submit">Save profile</button>
          </form>
        )}

        {tab === 'password' && (
          <form className="form" onSubmit={savePassword}>
            <input name="current_password" type="password" required placeholder="Current password" />
            <input name="password" type="password" required minLength={6} placeholder="New password (6+)" />
            <button className="btn" type="submit">Change password</button>
          </form>
        )}

        {tab === 'settings' && (
          <form className="form" onSubmit={saveSettings}>
            <label className="check-line"><input type="checkbox" name="notify_email" defaultChecked={user?.notify_email !== false} /> Email updates</label>
            <label className="check-line"><input type="checkbox" name="notify_offers" defaultChecked={user?.notify_offers !== false} /> Offer and birthday alerts</label>
            <label className="check-line"><input type="checkbox" name="notify_whatsapp" defaultChecked={user?.notify_whatsapp !== false} /> WhatsApp order bills</label>
            <button className="btn" type="submit">Save settings</button>
          </form>
        )}

        <div className="cta-row" style={{ maxWidth: 480, marginTop: 24 }}>
          <Link className="btn ghost" to="/orders">Order history</Link>
          <Link className="btn ghost" to="/wishlist">Wishlist</Link>
          <Link className="btn ghost" to="/cart">Bag</Link>
          <button className="btn ghost" type="button" onClick={async () => { await logout(); navigate('/'); }}>Sign out</button>
        </div>
      </div>
    </AuthGate>
  );
}
