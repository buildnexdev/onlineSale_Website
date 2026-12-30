import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, rupee } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';

export default function Product() {
  const { id } = useParams();
  const { user, wishIds, addToCart, toggleWish, requireAuth, showToast } = useShop();
  const [p, setP] = useState(null);
  const [photo, setPhoto] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [questions, setQuestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api('products/' + id).then((data) => {
      setP(data);
      setPhoto(data.image || data.images?.[0]?.url || '');
      setSize(data.sizes?.[0] || 'Free Size');
      setColor(data.colors?.[0]?.name || '');
    }).catch(() => setP(null));
    api('products/' + id + '/questions').then((d) => setQuestions(Array.isArray(d) ? d : [])).catch(() => setQuestions([]));
  }, [id]);

  if (!p) return <div className="wrap empty">Loading…</div>;

  const sizes = p.sizes?.length ? p.sizes : ['Free Size'];
  const colors = p.colors?.length ? p.colors : [{ name: 'Default', hex: '#111' }];
  const images = (p.images || []).map((img) => img.url).filter(Boolean);
  if (p.image && !images.includes(p.image)) images.unshift(p.image);
  const wished = wishIds.includes(Number(p.id));

  async function buyNow() {
    const ok = await addToCart(p, { size, color, go: '/checkout' });
    if (ok) navigate('/checkout');
  }

  async function ask(e) {
    e.preventDefault();
    if (!requireAuth('Login to ask a question')) return;
    const fd = new FormData(e.target);
    try {
      const rows = await api('products/' + id + '/questions', { method: 'POST', body: { question: fd.get('question') } });
      setQuestions(rows);
      e.target.reset();
      showToast('Question sent');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="wrap detail">
      <div>
        <div className="gallery">
          {photo ? <img src={photo} alt={p.name} /> : <div style={{ aspectRatio: '4/5' }} />}
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((src) => (
              <button key={src} className={'thumb' + (photo === src ? ' active' : '')} type="button" onClick={() => setPhoto(src)}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="brand">{p.name}</p>
        <h1>{p.category_name || ''}</h1>
        <div className="price">
          <b>{rupee(p.selling_price)}</b>
          {p.mrp > p.selling_price ? <s>{rupee(p.mrp)}</s> : null}
          {p.discount_pct ? <span className="off">({p.discount_pct}% OFF)</span> : null}
        </div>
        <p>{p.description}</p>
        <div className="note">{p.material ? 'Material: ' + p.material + ' · ' : ''}{p.category_name} · SKU {p.sku}</div>
        <label style={{ display: 'block', marginTop: 20, fontWeight: 700 }}>Select size</label>
        <div className="swatches">
          {sizes.map((s) => (
            <button key={s} className={'chip' + (size === s ? ' active' : '')} type="button" onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
        <label style={{ fontWeight: 700 }}>Select colour</label>
        <div className="swatches">
          {colors.map((c) => (
            <button key={c.name} className={'chip' + (color === c.name ? ' active' : '')} type="button" onClick={() => setColor(c.name)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="cta-row product-cta">
          <button className="btn ghost" type="button" onClick={() => toggleWish(p.id)}>{wished ? 'In wishlist' : 'Wishlist'}</button>
          <button className="btn ghost" type="button" onClick={() => addToCart(p, { size, color })}>Add to cart</button>
          <button className="btn" type="button" onClick={buyNow}>Buy now</button>
        </div>
        {!user && <p className="note">Browse freely. Login is asked only for cart, buy now and wishlist.</p>}

        <div className="qa">
          <h2>Questions & answers</h2>
          {questions.map((q) => (
            <div className="qa-item" key={q.id}>
              <p><strong>Q.</strong> {q.question}</p>
              {q.answer ? <p><strong>A.</strong> {q.answer}</p> : <p className="note">Waiting for an answer</p>}
            </div>
          ))}
          {!questions.length && <p className="note">No questions yet. Ask about size, fabric or delivery.</p>}
          <form className="form" onSubmit={ask}>
            <textarea name="question" required minLength={8} placeholder="Ask a question about this product" />
            <button className="btn" type="submit">Ask</button>
          </form>
        </div>
      </div>
    </div>
  );
}
