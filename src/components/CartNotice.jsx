import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';

export default function CartNotice() {
  const { cartNotice, setCartNotice } = useShop();
  if (!cartNotice) return null;
  return (
    <div className="cart-notice">
      <span>{cartNotice.name} is in your bag.</span>
      <Link className="btn" to="/cart" onClick={() => setCartNotice(null)}>View cart</Link>
      <button type="button" className="close" onClick={() => setCartNotice(null)}>×</button>
    </div>
  );
}
