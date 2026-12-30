import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';
import AccountNav from '../components/AccountNav.jsx';
import Tracker from '../components/Tracker.jsx';

export default function Orders() {
  const { user } = useShop();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) return;
    api('orders/mine').then((d) => setOrders(Array.isArray(d) ? d : [])).catch(() => setOrders([]));
  }, [user]);

  return (
    <AuthGate reason="Login to view your orders" go="/orders">
      <div className="wrap">
        <h2>Order history</h2>
        <AccountNav />
        {orders.map((o) => (
          <Link className="order-card" key={o.id} to={'/order/' + o.id}>
            <div className="order-card-top">
              <div>
                <strong>{o.order_no}</strong>
                <div className="note">{new Date(o.created_at).toLocaleString()} · {String(o.payment_method || '').toUpperCase()} · {o.payment_status}</div>
              </div>
              <b>{rupee(o.total)}</b>
            </div>
            <Tracker tracking={o.tracking} />
            {o.needs_payment && <span className="pay-pill">Pay now</span>}
          </Link>
        ))}
        {orders.length === 0 && <div className="empty">No orders yet.</div>}
      </div>
    </AuthGate>
  );
}
