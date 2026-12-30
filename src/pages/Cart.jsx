import { Link, useNavigate } from 'react-router-dom';
import { rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import AuthGate from '../components/AuthGate.jsx';

export default function Cart() {
  const { cart, updateCartQty, removeCart } = useShop();
  const navigate = useNavigate();

  return (
    <AuthGate reason="Login to view your bag" go="/cart">
      {!cart.length ? (
        <div className="wrap empty">
          Your bag is empty.
          <div style={{ marginTop: 16 }}><Link className="btn" to="/shop">Continue shopping</Link></div>
        </div>
      ) : (
        <CartBody cart={cart} updateCartQty={updateCartQty} removeCart={removeCart} navigate={navigate} />
      )}
    </AuthGate>
  );
}

function CartBody({ cart, updateCartQty, removeCart, navigate }) {
  const sub = cart.reduce((n, i) => n + i.price * i.qty, 0);
  const ship = sub >= 499 ? 0 : 49;

  return (
    <div className="wrap cart-layout">
      <div>
        <h2>Bag ({cart.length})</h2>
        {cart.map((i) => (
          <div className="bag-item" key={i.id}>
            {i.image ? <img src={i.image} alt="" /> : <div />}
            <div>
              <strong>{i.name}</strong>
              <div className="note">{i.size} · {i.color}</div>
              <div className="qty">
                <button type="button" onClick={() => updateCartQty(i.id, Math.max(1, i.qty - 1))}>−</button>
                <span>{i.qty}</span>
                <button type="button" onClick={() => updateCartQty(i.id, i.qty + 1)}>+</button>
              </div>
            </div>
            <div>
              <b>{rupee(i.line_total)}</b>
              <div>
                <button className="btn ghost" style={{ marginTop: 8, padding: '8px 10px', flex: 'none' }} type="button" onClick={() => removeCart(i.id)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="summary">
        <h3>Price details</h3>
        <p><span>Subtotal</span><b>{rupee(sub)}</b></p>
        <p><span>Shipping</span><b>{ship ? rupee(ship) : 'Free'}</b></p>
        <p><span>Total</span><b>{rupee(sub + ship)}</b></p>
        <button className="btn block" type="button" onClick={() => navigate('/checkout')}>Place order</button>
      </aside>
    </div>
  );
}
