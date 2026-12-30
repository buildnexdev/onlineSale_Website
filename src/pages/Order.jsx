import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';
import Tracker from '../components/Tracker.jsx';

export default function Order() {
  const { id } = useParams();
  const { user } = useShop();
  const [o, setO] = useState(null);

  useEffect(() => {
    if (!user) return;
    api('orders/' + id).then(setO).catch(() => setO(null));
  }, [id, user]);

  return (
    <AuthGate reason="Login to track this order" go={'/order/' + id}>
      {!o ? (
        <div className="wrap empty">Loading…</div>
      ) : (
        <div className="wrap" style={{ maxWidth: 640 }}>
          <h2>Order tracking</h2>
          <p><strong>{o.order_no}</strong></p>
          <p className="note">{String(o.payment_method || '').toUpperCase()} · {o.payment_status} · {rupee(o.total)}</p>
          <Tracker tracking={o.tracking} />
          {o.needs_payment && (
            <p className="banner">Online payment is pending. <Link to={'/pay/' + o.id}>Pay now</Link></p>
          )}
          <div className="summary" style={{ margin: '16px 0' }}>
            {(o.items || []).map((i) => (
              <p key={i.id}><span>{i.product_name} × {i.qty}</span><b>{rupee(i.line_total)}</b></p>
            ))}
          </div>
          <p className="note">{o.address}, {o.city} {o.pincode}</p>
          <div className="cta-row">
            {o.whatsapp_url && <a className="btn ghost" href={o.whatsapp_url} target="_blank" rel="noreferrer">Bill on WhatsApp</a>}
            <Link className="btn ghost" to="/orders">Order history</Link>
            <Link className="btn" to="/shop">Keep shopping</Link>
          </div>
        </div>
      )}
    </AuthGate>
  );
}
