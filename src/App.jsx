import { Navigate, Route, Routes } from 'react-router-dom';
import { useShop } from './context/ShopContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import AuthModal from './components/AuthModal.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Checkout from './pages/Checkout.jsx';
import Account from './pages/Account.jsx';
import Wallet from './pages/Wallet.jsx';
import Refer from './pages/Refer.jsx';
import Order from './pages/Order.jsx';
import Orders from './pages/Orders.jsx';
import Pay from './pages/Pay.jsx';
import CartNotice from './components/CartNotice.jsx';
import WhatsAppDock from './components/WhatsAppDock.jsx';

export default function App() {
  const { toast, ready } = useShop();

  if (!ready) return <div className="empty">Loading store…</div>;

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/account" element={<Account />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/refer" element={<Refer />} />
        <Route path="/pay/:id" element={<Pay />} />
        <Route path="/order/:id" element={<Order />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <WhatsAppDock />
      <CartNotice />
      <AuthModal />
      {toast ? <div className="toast">{toast}</div> : null}
    </>
  );
}
