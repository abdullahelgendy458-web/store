import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { CATS } from '../categories.js';
export default function Header() {
  const { count, setOpen } = useCart(); const nav = useNavigate(); const [q, setQ] = useState(''); const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  return (<header className={`header ${scrolled ? 'scrolled' : ''}`}>
    <Link to="/" className="logo">حركة</Link>
    <nav className="nav">{CATS.map(c => <Link key={c} to={`/?cat=${encodeURIComponent(c)}#shop`}>{c}</Link>)}</nav>
    <form className="search" onSubmit={e => { e.preventDefault(); nav(`/?q=${encodeURIComponent(q)}#shop`); }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث" aria-label="بحث" />
    </form>
    <button className="bag-btn" onClick={() => setOpen(true)} aria-label="فتح الحقيبة">الحقيبة <span key={count} className="cnt">{count}</span></button>
  </header>);
}
