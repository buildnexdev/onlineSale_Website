import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, asList } from '../api.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

function FilterFields({ categories, params }) {
  return (
    <>
      <label>Category</label>
      <select name="category" defaultValue={params.get('category') || ''}>
        <option value="">All</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <label>Min price</label>
      <input name="min_price" type="number" defaultValue={params.get('min_price') || ''} />
      <label>Max price</label>
      <input name="max_price" type="number" defaultValue={params.get('max_price') || ''} />
      <label>Size</label>
      <select name="size" defaultValue={params.get('size') || ''}>
        <option value="">Any</option>
        {['S', 'M', 'L', 'XL', 'Free Size'].map((s) => <option key={s}>{s}</option>)}
      </select>
      <label>Colour</label>
      <input name="color" defaultValue={params.get('color') || ''} placeholder="Wine, Gold..." />
      <label>For</label>
      <select name="gender" defaultValue={params.get('gender') || ''}>
        <option value="">Anyone</option>
        {['women', 'men', 'kids', 'unisex'].map((g) => <option key={g}>{g}</option>)}
      </select>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400 }}>
        <input type="checkbox" name="has_offer" defaultChecked={!!params.get('has_offer')} /> Offers only
      </label>
      <button className="btn block" style={{ marginTop: 16 }} type="submit">Apply</button>
    </>
  );
}

export default function Shop() {
  const { categories } = useShop();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [openFilters, setOpenFilters] = useState(false);

  const category = params.get('category') || '';
  const q = params.get('q') || '';

  useEffect(() => {
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category_id', category);
    ['min_price', 'max_price', 'size', 'color', 'gender', 'sort', 'has_offer'].forEach((k) => {
      const v = params.get(k);
      if (v) qs.set(k, v);
    });
    api('products' + (qs.toString() ? '?' + qs : '')).then((d) => setProducts(asList(d))).catch(() => setProducts([]));
  }, [params, category, q]);

  function apply(form) {
    const fd = new FormData(form);
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    const sort = params.get('sort');
    if (sort) next.set('sort', sort);
    for (const [k, v] of fd.entries()) {
      if (k === 'has_offer') {
        if (v) next.set('has_offer', '1');
        continue;
      }
      if (v) next.set(k, v);
    }
    setParams(next);
    setOpenFilters(false);
  }

  function setSort(value) {
    const next = new URLSearchParams(params);
    next.set('sort', value);
    setParams(next);
  }

  return (
    <div className="wrap">
      <div className="filter-bar">
        <button className="btn ghost" type="button" onClick={() => setOpenFilters(true)}>Filters</button>
        <select value={params.get('sort') || 'newest'} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="discount">Discount</option>
        </select>
      </div>
      <div className="shop-layout">
        <form className="filters" key={'d-' + params.toString()} onSubmit={(e) => { e.preventDefault(); apply(e.target); }}>
          <h3>Filters</h3>
          <FilterFields categories={categories} params={params} />
        </form>
        <div>
          <div className="sort-row">
            <h2 style={{ margin: 0 }}>{products.length} items</h2>
            <select className="desktop-sort" value={params.get('sort') || 'newest'} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="discount">Discount</option>
            </select>
          </div>
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {products.length === 0 && <div className="empty">Nothing matches these filters.</div>}
        </div>
      </div>
      {openFilters && (
        <div className="modal-back" onClick={(e) => { if (e.target === e.currentTarget) setOpenFilters(false); }}>
          <div className="modal" style={{ width: 360 }}>
            <button className="close" type="button" onClick={() => setOpenFilters(false)}>×</button>
            <form className="filters drawer" key={'m-' + params.toString()} onSubmit={(e) => { e.preventDefault(); apply(e.target); }}>
              <h3>Filters</h3>
              <FilterFields categories={categories} params={params} />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
