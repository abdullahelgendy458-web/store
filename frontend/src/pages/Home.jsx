import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import { WHATSAPP_DISPLAY, waLink } from '../config.js';
import ProductCard from '../components/ProductCard.jsx';
import { CATS, SHOE_SUBS } from '../categories.js';
export default function Home() {
  const [params, setParams] = useSearchParams(); const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true);
  const cat = params.get('cat') || '', q = params.get('q') || '', sub = params.get('sub') || '';
  useEffect(() => { fetch('/api/products').then(r => r.json()).then(setProducts).catch(() => {}).finally(() => setLoading(false)); }, []);
  useEffect(() => { if (location.hash === '#shop') document.getElementById('shop')?.scrollIntoView(); }, [cat, q, loading]);
  const list = useMemo(() => products.filter(p => (!cat || p.category === cat || (cat === 'عروض' && p.discount > 0)) && (!sub || p.subcategory === sub) && (!q || p.title.includes(q))), [products, cat, sub, q]);
  const edit = fn => { const n = new URLSearchParams(params); fn(n); setParams(n); };
  const setCat = c => edit(n => { c ? n.set('cat', c) : n.delete('cat'); n.delete('sub'); });
  const setSub = k => edit(n => { k ? n.set('sub', k) : n.delete('sub'); });
  const subLabel = SHOE_SUBS.find(x => x.key === sub)?.label || sub;
  const active = [sub && { k: 'sub', label: subLabel, clear: () => setSub('') }, q && { k: 'q', label: `بحث: ${q}`, clear: () => edit(n => n.delete('q')) }].filter(Boolean);
  return (<main>
    <HeroBanner />
    <div className="perks"><div className="perk"><b>شحن لكل المحافظات</b></div><div className="perk"><b>سعر الجمله</b></div><div className="perk"><b>اعلي جوده</b></div><a className="perk wa" href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا عبر واتساب"><WhatsAppIcon size={28} /><div><b>تواصل هنا</b><span className="wa-num">{WHATSAPP_DISPLAY}</span></div></a></div>
    <section id="shop" className="shop">
      <h2 className="sec-title">تسوق المنتجات</h2>
      <div className="filters">
        <div className="f-cat"><span className="f-label">الفئة</span><button className={`pill ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>{CATS.map(c => <button key={c} className={`pill ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
        {cat === 'أحذية رياضية' && <div className="f-extra"><span className="f-label">النوع</span><button className={`pill ${!sub ? 'on' : ''}`} onClick={() => setSub('')}>الكل</button>{SHOE_SUBS.map(x => <button key={x.key} className={`pill ${sub === x.key ? 'on' : ''}`} onClick={() => setSub(x.key)}>{x.label}</button>)}</div>}
      </div>
      <div className="filter-row"><span className="muted">{list.length} منتج</span></div>
      {active.length > 0 && <div className="fchips">{active.map(a => <button key={a.k} className="fchip" onClick={a.clear}>{a.label} ✕</button>)}</div>}
      {loading ? <div className="grid">{[0, 1, 2, 3].map(k => <div key={k} className="skel" />)}</div> : !list.length ? <p className="muted">لا توجد منتجات مطابقة. جرّب إزالة بعض الفلاتر.</p>
        : <div className="grid">{list.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70}><ProductCard p={p} /></Reveal>)}</div>}
    </section>
  </main>);
}
