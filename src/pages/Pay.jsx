import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';

export default function Pay() {
  const { id } = useParams();
  const { user, showToast } = useShop();
  const [o, setO] = useState(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    api('orders/' + id).then(setO).catch(() => setO(null));
  }, [id, user]);

  async function pay(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setBusy(true);
    try {
      const paid = await api('orders/' + id + '/pay', { method: 'POST', body: { txn_id: fd.get('txn_id') || '' } });
      showToast('Payment received');
      navigate('/order/' + paid.id);
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthGate reason="Login to pay" go={'/pay/' + id}>
      {!o ? (
        <div className="wrap empty">Loading…</div>
      ) : o.payment_status === 'paid' ? (
        <div className="wrap empty">
          Already paid.
          <div style={{ marginTop: 16 }}><Link className="btn" to={'/order/' + o.id}>Track order</Link></div>
        </div>
      ) : (
        <div className="wrap" style={{ maxWidth: 480 }}>
          <h2>Online payment</h2>
          <p>Order <strong>{o.order_no}</strong></p>
          <p className="banner">Amount to pay: <strong>{rupee(o.total)}</strong></p>
          <p className="note">Pay by UPI / net banking / card. After you complete payment, confirm below so we can pack your order.</p>
          <form className="form" onSubmit={pay}>
            <input name="txn_id" placeholder="UPI / UTR / transaction id (optional)" />
            <button className="btn block" disabled={busy} type="submit">{busy ? 'Please wait…' : 'Pay ' + rupee(o.total)}</button>
          </form>
          <p className="note">Prefer cash? This order was placed as online payment. For COD, place a new order and choose Cash on delivery.</p>
        </div>
      )}
    </AuthGate>
  );
}
