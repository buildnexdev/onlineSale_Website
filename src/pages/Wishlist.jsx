import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import AuthGate from '../components/AuthGate.jsx';

export default function Wishlist() {
  const { user, wishIds } = useShop();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!user) return;
    api('wishlist').then((data) => setProducts(data.products || [])).catch(() => setProducts([]));
  }, [user, wishIds]);

  return (
    <AuthGate reason="Login to view your wishlist" go="/wishlist">
      <div className="wrap">
        <div className="section-head"><h2>Wishlist</h2></div>
        {products.length ? (
          <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="empty">Nothing saved yet. Tap ♡ on a product.</div>
        )}
      </div>
    </AuthGate>
  );
}
