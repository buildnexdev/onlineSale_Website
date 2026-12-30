import { useEffect, useState } from 'react';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';
import AccountNav from '../components/AccountNav.jsx';

export default function Wallet() {
  const { user, refreshUser } = useShop();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!user) return;
    api('wallet').then((d) => {
      setData(d);
      if (d.user) refreshUser(d.user);
    }).catch(() => setData(null));
  }, [user?.id]);

  const rules = data?.rules || {};

  return (
    <AuthGate reason="Login to view your wallet" go="/wallet">
      <div className="wrap">
        <h2>Wallet</h2>
        <AccountNav />
        <div className="stat-row">
          <div className="stat-card"><small>Balance</small><b>{rupee(user?.wallet_balance)}</b></div>
          <div className="stat-card"><small>Coins</small><b>{user?.coins || 0}</b></div>
        </div>
        <p className="note">
          Every ₹100 on an order gives {rules.coins_per_100 || 2} coins. At {rules.coin_batch || 100} coins they convert to {rupee(rules.coin_batch_value || 100)} in this wallet. Referral rewards also land here. Use wallet balance on checkout.
        </p>
        <div className="section-head"><h2>Wallet history</h2></div>
        {(data?.wallet || []).map((row) => (
          <div className="ledger" key={row.id}>
            <div>
              <strong>{row.direction === 'credit' ? '+' : '−'}{rupee(row.amount)}</strong>
              <div className="note">{row.note || row.source}</div>
            </div>
            <span>{rupee(row.balance_after)}</span>
          </div>
        ))}
        {!data?.wallet?.length && <div className="empty">No wallet activity yet.</div>}
        <div className="section-head"><h2>Coin history</h2></div>
        {(data?.coins || []).map((row) => (
          <div className="ledger" key={row.id}>
            <div>
              <strong>{row.coins > 0 ? '+' : ''}{row.coins} coins</strong>
              <div className="note">{row.note || row.source}</div>
            </div>
            <span>{row.coins_after} left</span>
          </div>
        ))}
        {!data?.coins?.length && <div className="empty">Shop ₹100+ to start collecting coins.</div>}
      </div>
    </AuthGate>
  );
}
