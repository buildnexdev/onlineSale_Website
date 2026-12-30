import { useEffect, useState } from 'react';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';
import AccountNav from '../components/AccountNav.jsx';

export default function Refer() {
  const { user, refreshUser, showToast } = useShop();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!user) return;
    api('refer').then((d) => {
      setData(d);
      if (d.user) refreshUser(d.user);
    }).catch(() => setData(null));
  }, [user?.id]);

  const code = data?.code || user?.referral_code || '';
  const share = typeof window !== 'undefined'
    ? window.location.origin + '/onlinesalePlatform/website/?ref=' + encodeURIComponent(code)
    : code;

  function copy() {
    navigator.clipboard.writeText(share).then(() => showToast('Link copied')).catch(() => showToast(share));
  }

  return (
    <AuthGate reason="Login to refer and earn" go="/refer">
      <div className="wrap">
        <h2>Refer & earn</h2>
        <AccountNav />
        <div className="stat-row">
          <div className="stat-card"><small>Your code</small><b>{code || '—'}</b></div>
          <div className="stat-card"><small>Earned</small><b>{rupee(data?.earned)}</b></div>
          <div className="stat-card"><small>Friends</small><b>{data?.friends?.length || 0}</b></div>
        </div>
        <p className="note">
          Share your code. When a friend registers with it and places their first order, {rupee(data?.reward || 50)} is added to your wallet.
        </p>
        <div className="share-box">
          <input readOnly value={share} />
          <button className="btn" type="button" onClick={copy}>Copy link</button>
        </div>
        <div className="section-head"><h2>Friends who joined</h2></div>
        {(data?.friends || []).map((f) => (
          <div className="ledger" key={f.id}>
            <strong>{f.name}</strong>
            <span className="note">{f.joined?.slice(0, 10)}</span>
          </div>
        ))}
        {!data?.friends?.length && <div className="empty">No referrals yet.</div>}
      </div>
    </AuthGate>
  );
}
