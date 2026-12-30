import { Link } from 'react-router-dom';
import { rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductCard({ product }) {
  const { wishIds, toggleWish } = useShop();
  const wished = wishIds.includes(Number(product.id));

  return (
    <article className="pcard">
      <button
        className={'wish' + (wished ? ' on' : '')}
        type="button"
        aria-label="Wishlist"
        onClick={() => toggleWish(product.id)}
      >♡</button>
      <Link to={'/product/' + product.id}>
        <div className="img">
          {product.image ? <img src={product.image} alt="" /> : null}
        </div>
        <div className="brand">{product.name}</div>
        <div className="name">{product.category_name || ''}</div>
        <div className="price">
          <b>{rupee(product.selling_price)}</b>
          {product.mrp > product.selling_price ? <s>{rupee(product.mrp)}</s> : null}
          {product.discount_pct ? <span className="off">({product.discount_pct}% OFF)</span> : null}
        </div>
      </Link>
    </article>
  );
}
