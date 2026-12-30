import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';

export default function Checkout() {
  const { user, cart, loadSession, refreshUser, showToast } = useShop();
  const navigate = useNavigate();

  return (
    <AuthGate reason="Login to checkout" go="/checkout">
      {!cart.length ? (
        <div className="wrap empty">Your bag is empty.</div>
      ) : (
        <CheckoutForm user={user} cart={cart} loadSession={loadSession} refreshUser={refreshUser} showToast={showToast} navigate={navigate} />
      )}
    </AuthGate>
  );
}

function CheckoutForm({ user, cart, loadSession, refreshUser, showToast, navigate }) {
  const sub = cart.reduce((n, i) => n + i.price * i.qty, 0);
  const ship = sub >= 499 ? 0 : 49;
  const [coupon, setCoupon] = useState(user?.is_first_order ? 'NEWUSER' : '');
  const [couponOff, setCouponOff] = useState(0);
  const [useBirthday, setUseBirthday] = useState(!!user?.birthday?.eligible);
  const [walletAmt, setWalletAmt] = useState(0);

  const birthdayOff = useMemo(() => {
    if (!useBirthday || !user?.birthday?.eligible) return 0;
    if (sub < (user.birthday.min_order || 299)) return 0;
    const raw = sub * ((user.birthday.percent || 15) / 100);
    return Math.min(raw, user.birthday.max || 250, sub);
  }, [useBirthday, user, sub]);

  const afterDiscounts = Math.max(0, sub - couponOff - birthdayOff);
  const payable = afterDiscounts + ship;
  const walletMax = Math.min(Number(user?.wallet_balance || 0), payable);
  const walletUse = Math.min(Number(walletAmt) || 0, walletMax);
  const total = Math.max(0, payable - walletUse);
  const coinPreview = Math.floor((afterDiscounts + ship) / 100) * 2;

  async function applyCoupon() {
    if (!coupon.trim()) {
      setCouponOff(0);
      return;
    }
    try {
      const data = await api('discounts/validate', { method: 'POST', body: { code: coupon.trim(), subtotal: sub } });
      setCouponOff(data.amount || 0);
      showToast(data.code + ' applied');
    } catch (err) {
      setCouponOff(0);
      showToast(err.message);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    body.items = cart.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size, color: i.color }));
    body.coupon_code = coupon.trim();
    body.use_birthday_offer = useBirthday ? 1 : 0;
    body.wallet_amount = walletUse;
    const waWin = window.open('', '_blank');
    try {
      const order = await api('orders', { method: 'POST', body });
      await loadSession();
      if (order.user) refreshUser(order.user);
      if (order.needs_payment) {
        if (waWin) waWin.close();
        navigate('/pay/' + order.id);
        return;
      }
      if (order.whatsapp_url && waWin) waWin.location = order.whatsapp_url;
      else if (waWin) waWin.close();
      navigate('/order/' + order.id);
    } catch (err) {
      if (waWin) waWin.close();
      showToast(err.message);
    }
  }

  return (
    <div className="wrap">
      <h2>Checkout</h2>
      <form className="form" onSubmit={onSubmit}>
        <input name="customer_name" required placeholder="Full name" defaultValue={user.name || ''} />
        <input name="customer_phone" required placeholder="WhatsApp number" defaultValue={user.phone || ''} />
        <p className="note">Your bill will be sent to this WhatsApp number.</p>
        <input name="customer_email" type="email" placeholder="Email" defaultValue={user.email || ''} />
        <textarea name="address" required placeholder="Address" defaultValue={user.address || ''} />
        <input name="city" required placeholder="City" defaultValue={user.city || ''} />
        <input name="state" placeholder="State" defaultValue={user.state || ''} />
        <input name="pincode" required placeholder="Pincode" defaultValue={user.pincode || ''} />
        <div className="pay">
          <label><input type="radio" name="payment_method" value="cod" defaultChecked /> Cash on delivery</label>
          <label><input type="radio" name="payment_method" value="online" /> Online payment (UPI / card / net banking)</label>
        </div>

        {user?.is_first_order && <p className="banner">New user coupon <strong>NEWUSER</strong> — ₹100 off on ₹499+</p>}
        <div className="coupon-row">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" />
          <button className="btn ghost" type="button" style={{ flex: 'none' }} onClick={applyCoupon}>Apply</button>
        </div>

        {user?.birthday?.eligible ? (
          <label className="check-line">
            <input type="checkbox" checked={useBirthday} onChange={(e) => setUseBirthday(e.target.checked)} />
            Use birthday offer ({user.birthday.percent}% off, once this year)
          </label>
        ) : (
          <p className="note">{user?.birthday?.reason}</p>
        )}

        {walletMax > 0 && (
          <label>
            Use wallet (max {rupee(walletMax)})
            <input type="number" min="0" max={walletMax} value={walletAmt} onChange={(e) => setWalletAmt(e.target.value)} />
          </label>
        )}

        <div className="summary">
          <p><span>Items</span><b>{rupee(sub)}</b></p>
          {couponOff > 0 && <p><span>Coupon</span><b>−{rupee(couponOff)}</b></p>}
          {birthdayOff > 0 && <p><span>Birthday</span><b>−{rupee(birthdayOff)}</b></p>}
          <p><span>Shipping</span><b>{ship ? rupee(ship) : 'Free'}</b></p>
          {walletUse > 0 && <p><span>Wallet</span><b>−{rupee(walletUse)}</b></p>}
          <p><span>To pay</span><b>{rupee(total)}</b></p>
          {coinPreview > 0 && <p className="note">This order will add {coinPreview} coins</p>}
          <button className="btn block" type="submit">Place order</button>
        </div>
      </form>
    </div>
  );
}
