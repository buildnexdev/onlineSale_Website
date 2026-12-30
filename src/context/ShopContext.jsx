import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, asList, getToken, setToken } from '../api.js';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishIds, setWishIds] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState('Login to continue');
  const [pending, setPending] = useState(null);
  const [toast, setToast] = useState('');
  const [cartNotice, setCartNotice] = useState(null);
  const [whatsapp, setWhatsapp] = useState([]);
  const [ready, setReady] = useState(false);
  const pendingRef = useRef(null);
  pendingRef.current = pending;

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const loadSession = useCallback(async () => {
    if (!getToken()) {
      setCart([]);
      setWishIds([]);
      return;
    }
    try {
      const [cartRows, wish] = await Promise.all([api('cart'), api('wishlist')]);
      setCart(Array.isArray(cartRows) ? cartRows : []);
      setWishIds(Array.isArray(wish?.ids) ? wish.ids : []);
    } catch {
      setCart([]);
      setWishIds([]);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) sessionStorage.setItem('vijis_ref', ref.toUpperCase());
  }, []);

  const refreshUser = useCallback((next) => {
    if (next) setUser(next);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [cats, offs, info] = await Promise.all([
          api('categories'),
          api('offers'),
          api('shop/info').catch(() => ({ whatsapp: [] })),
        ]);
        setCategories(asList(cats));
        setOffers(asList(offs));
        setWhatsapp(asList(info?.whatsapp));
      } catch {
        setCategories([]);
        setOffers([]);
      }
      if (getToken()) {
        try {
          const me = await api('auth/me');
          if (me?.user) setUser(me.user);
          else throw new Error('Invalid session');
          await loadSession();
        } catch {
          setToken(null);
          setUser(null);
        }
      }
      setReady(true);
    })();
  }, [loadSession]);

  const requireAuth = useCallback((reason, next = null) => {
    if (user && getToken()) return true;
    setAuthReason(reason);
    setPending(next);
    setAuthOpen(true);
    return false;
  }, [user]);

  const addToCart = useCallback(async (product, extras = {}, skipAuth = false) => {
    if (!skipAuth && !requireAuth('Login to add this to your bag', { type: 'cart', product, extras, go: extras.go || '/cart' })) {
      return false;
    }
    try {
      const rows = await api('cart', {
        method: 'POST',
        body: {
          product_id: product.id || product.product_id,
          qty: extras.qty || 1,
          size: extras.size || product.sizes?.[0] || '',
          color: extras.color || product.colors?.[0]?.name || '',
        },
      });
      setCart(Array.isArray(rows) ? rows : []);
      if (extras.go && extras.go !== '/cart') {
        showToast('Added to bag');
      } else {
        setCartNotice({ name: product.name || 'Item' });
      }
      return true;
    } catch (e) {
      showToast(e.message);
      return false;
    }
  }, [requireAuth, showToast]);

  const toggleWish = useCallback(async (productId, skipAuth = false) => {
    if (!skipAuth && !requireAuth('Login to save this to your wishlist', { type: 'wishlist', productId })) {
      return false;
    }
    try {
      const on = wishIds.includes(Number(productId));
      const data = on
        ? await api('wishlist/' + productId, { method: 'DELETE' })
        : await api('wishlist', { method: 'POST', body: { product_id: Number(productId) } });
      setWishIds(data.ids || []);
      showToast(on ? 'Removed from wishlist' : 'Saved to wishlist');
      return true;
    } catch (e) {
      showToast(e.message);
      return false;
    }
  }, [requireAuth, showToast, wishIds]);

  const finishAuth = useCallback(async (data, message) => {
    setToken(data.token);
    setUser(data.user);
    await loadSession();
    setAuthOpen(false);
    const p = pendingRef.current;
    setPending(null);
    let go = null;
    if (p?.type === 'cart' && p.product) {
      await addToCart(p.product, p.extras || {}, true);
      go = p.go || '/cart';
    } else if (p?.type === 'wishlist' && p.productId) {
      await toggleWish(p.productId, true);
      go = p.go || null;
    } else if (p?.go) {
      go = p.go;
    }
    showToast(message);
    return go;
  }, [addToCart, loadSession, showToast, toggleWish]);

  const login = useCallback(async (body) => {
    const data = await api('auth/login', { method: 'POST', body: { ...body, role: 'customer' } });
    return finishAuth(data, 'Logged in');
  }, [finishAuth]);

  const register = useCallback(async (body) => {
    const data = await api('auth/register', { method: 'POST', body });
    return finishAuth(data, "Welcome to Viji's Shop");
  }, [finishAuth]);

  const logout = useCallback(async () => {
    try { await api('auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setToken(null);
    setUser(null);
    setCart([]);
    setWishIds([]);
    showToast('Signed out');
  }, [showToast]);

  const updateCartQty = useCallback(async (id, qty) => {
    try {
      const rows = await api('cart/' + id, { method: 'POST', body: { qty } });
      setCart(Array.isArray(rows) ? rows : []);
    } catch (e) {
      showToast(e.message);
    }
  }, [showToast]);

  const removeCart = useCallback(async (id) => {
    try {
      const rows = await api('cart/' + id, { method: 'DELETE' });
      setCart(Array.isArray(rows) ? rows : []);
    } catch (e) {
      showToast(e.message);
    }
  }, [showToast]);

  const cartCount = useMemo(() => cart.reduce((n, i) => n + Number(i.qty || 1), 0), [cart]);

  const value = {
    ready, user, categories, offers, cart, wishIds, cartCount,
    authOpen, setAuthOpen, authReason, toast, showToast, cartNotice, setCartNotice, whatsapp,
    login, register, logout, requireAuth, addToCart, updateCartQty, removeCart, toggleWish, loadSession, refreshUser,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
