import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Home from './pages/Home.jsx';
import Checkout from './pages/Checkout.jsx';
import Admin from './pages/Admin.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import Favorites from './pages/Favorites.jsx';
import ProductPage from './pages/ProductPage.jsx';
export default function App() {
  const { pathname } = useLocation();
  return (<>
    <div className="topbar">شحن لكل المحافظات · <b>الدفع عند الاستلام</b> <span className="hide-m"> · خصومات على أحدث المنتجات</span></div>
    <Header /><CartDrawer /><WhatsAppFloat />
    <div key={pathname.split('/')[1]} className="page-fade">
      <Routes><Route path="/" element={<Home />} /><Route path="/product/:id" element={<ProductPage />} /><Route path="/favorites" element={<Favorites />} /><Route path="/checkout" element={<Checkout />} /><Route path="/admin" element={<Admin />} /></Routes>
    </div>
    <footer className="footer"><div className="foot-logo">القطري للرياضه</div><p>ملابس وأحذية وأدوات رياضية · الدفع نقدًا عند الاستلام داخل مصر</p></footer>
  </>);
}
