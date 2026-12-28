import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useFav } from '../context/FavContext.jsx';
import { CATS, SHOE_SUBS } from '../categories.js';
export default function Header() {
  const { count, setOpen } = useCart(); const { count: favCount } = useFav(); const nav = useNavigate(); const [q, setQ] = useState(''); const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false); const [menuOpen, setMenuOpen] = useState(false); const inputRef = useRef(null);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => { if (searchOpen) inputRef.current?.focus(); }, [searchOpen]);
  return (<header className={`header ${scrolled ? 'scrolled' : ''}`}>
    <button className="menu-btn" onClick={() => setMenuOpen(o => !o)} aria-label="الأقسام" aria-expanded={menuOpen}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg><span>الأقسام</span></button>
    <Link to="/" className="logo"><img src="/logo.png" alt="" />القطري للرياضه</Link>
    <nav className={`nav ${menuOpen ? 'open' : ''}`} onClick={e => { if (e.target.closest('a')) setMenuOpen(false); }}>{CATS.map(c => c === 'أحذية رياضية'
      ? <div className="dd" key={c}><Link to={`/?cat=${encodeURIComponent(c)}#shop`}>{c}</Link>
          <div className="dd-menu">{SHOE_SUBS.map(s => <Link key={s.key} to={`/?cat=${encodeURIComponent(c)}&sub=${encodeURIComponent(s.key)}#shop`}>{s.label}</Link>)}</div></div>
      : <Link key={c} to={`/?cat=${encodeURIComponent(c)}#shop`}>{c}</Link>)}</nav>
    <button className="search-toggle" onClick={() => setSearchOpen(o => !o)} aria-label="بحث"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.300-4.300" /></svg></button>
    <form className={`search ${searchOpen ? 'open' : ''}`} onSubmit={e => { e.preventDefault(); nav(`/?q=${encodeURIComponent(q)}#shop`); setSearchOpen(false); }}>
      <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث" aria-label="بحث" />
    </form>
    <Link to="/favorites" className="fav-link" aria-label="المفضلة"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.800-8 11-8 11z" /></svg>{favCount > 0 && <span key={favCount} className="cnt">{favCount}</span>}</Link>
    <button className="bag-btn" onClick={() => setOpen(true)} aria-label="فتح الحقيبة">الحقيبة <span key={count} className="cnt">{count}</span></button>
  </header>);
}
