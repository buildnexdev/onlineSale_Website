import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, asList, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const { categories, offers } = useShop();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api('products').then((d) => setProducts(asList(d))).catch(() => setProducts([]));
  }, []);

  const offerProducts = products.filter((p) => p.offer);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <h1>Viji's Shop</h1>
          <p>Clothes, accessories and more — browse freely, login only when you bag it.</p>
        </div>
        <Link className="btn" to="/shop" style={{ flex: 'none' }}>Shop now</Link>
      </section>

      {offers.length > 0 && (
        <div className="offer-row">
          {offers.slice(0, 3).map((o) => (
            <Link className="offer-card" key={o.id} to={'/product/' + o.product_id}>
              <small>{o.category_name}</small>
              <strong>{o.product_name}</strong>
              <div><b>{o.offer_label}</b> · now {rupee(o.selling_price)}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="section-head"><h2>Categories</h2></div>
      <div className="cats-inner" style={{ paddingBottom: 20 }}>
        {categories.map((c) => (
          <Link className="cat-link" key={c.id} to={'/shop?category=' + c.id}>{c.name} ({c.product_count})</Link>
        ))}
      </div>

      {offerProducts.length > 0 && (
        <>
          <div className="section-head"><h2>Offers on now</h2><Link to="/shop?has_offer=1">See all</Link></div>
          <div className="grid">{offerProducts.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </>
      )}

      <div className="section-head"><h2>All products</h2></div>
      <div className="grid">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      {products.length === 0 && <div className="empty">No products yet. Add them from admin.</div>}
    </div>
  );
}
