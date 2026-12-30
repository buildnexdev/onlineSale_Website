import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';

export default function Header() {
  const { user, categories, cartCount, wishIds, setAuthOpen, requireAuth } = useShop();
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  function onSearch(e) {
    e.preventDefault();
    navigate('/shop' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : ''));
  }

  function goProtected(path, reason) {
    if (!user) {
      requireAuth(reason, { go: path });
      return;
    }
    navigate(path);
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="logo" to="/">Viji's Shop</Link>
        <form className="search" onSubmit={onSearch}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products, brands and more" />
          <button type="submit" aria-label="Search">⌕</button>
        </form>
        <nav className="nav-actions">
          {user ? (
            <>
              <Link className="icon-link" to="/orders"><b>☰</b><span>Orders</span></Link>
              <Link className="icon-link" to="/account"><b>●</b><span>{(user.name || 'Account').split(' ')[0]}</span></Link>
            </>
          ) : (
            <button className="icon-link" type="button" onClick={() => setAuthOpen(true)}>
              <b>●</b><span>Login</span>
            </button>
          )}
          <button className="icon-link" type="button" onClick={() => goProtected('/wishlist', 'Login to view your wishlist')}>
            <b>♡</b><span>Wishlist</span>
            {wishIds.length > 0 && <i className="badge-count">{wishIds.length}</i>}
          </button>
          <button className="icon-link" type="button" onClick={() => goProtected('/cart', 'Login to view your bag')}>
            <b>👜</b><span>Bag</span>
            {cartCount > 0 && <i className="badge-count">{cartCount}</i>}
          </button>
        </nav>
      </div>
      <div className="cats-bar">
        <div className="cats-inner">
          <NavLink className={({ isActive }) => 'cat-link' + (isActive ? ' active' : '')} to="/shop" end>All</NavLink>
          {categories.map((c) => (
            <Link key={c.id} className="cat-link" to={'/shop?category=' + c.id}>{c.name}</Link>
          ))}
        </div>
      </div>
    </header>
  );
}
