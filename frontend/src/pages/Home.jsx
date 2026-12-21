import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import HeroBanner from '../components/HeroBanner.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { CATS } from '../categories.js';
export default function Home() {
  const [params, setParams] = useSearchParams(); const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true);
  const [size, setSize] = useState('');
  const cat = params.get('cat') || '', q = params.get('q') || '';
  useEffect(() => { fetch('/api/products').then(r => r.json()).then(setProducts).catch(() => {}).finally(() => setLoading(false)); }, []);
  useEffect(() => { if (location.hash === '#shop') document.getElementById('shop')?.scrollIntoView(); }, [cat, q, loading]);
  const SIZES = useMemo(() => [...new Set(products.flatMap(p => p.sizes))], [products]);
  const list = useMemo(() => products.filter(p => (!cat || p.category === cat || (cat === 'عروض' && p.discount > 0)) && (!size || p.sizes.includes(size)) && (!q || p.title.includes(q))), [products, cat, size, q]);
  const setCat = c => { const n = new URLSearchParams(params); c ? n.set('cat', c) : n.delete('cat'); setParams(n); };
  return (<main>
    <HeroBanner />
    <div className="perks"><div className="perk"><b>شحن لكل المحافظات</b><span>توصيل لباب البيت</span></div><div className="perk"><b>الدفع عند الاستلام</b><span>ادفع بعد ما تستلم</span></div><div className="perk"><b>خامات رياضية عالية الجودة</b><span>للأداء والراحة</span></div></div>
    <section id="shop" className="shop">
      <h2 className="sec-title">تسوق المنتجات</h2>
      <div className="filters">
        <div><span className="f-label">الفئة</span><button className={`pill ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>{CATS.map(c => <button key={c} className={`pill ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div><span className="f-label">المقاس</span><button className={`pill ${!size ? 'on' : ''}`} onClick={() => setSize('')}>الكل</button>{SIZES.map(s => <button key={s} className={`pill ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
      </div>
      {loading ? <div className="grid">{[0, 1, 2, 3].map(k => <div key={k} className="skel" />)}</div> : !list.length ? <p className="muted">لا توجد منتجات مطابقة. جرّب إزالة بعض الفلاتر.</p>
        : <div className="grid">{list.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70}><ProductCard p={p} /></Reveal>)}</div>}
    </section>
  </main>);
}
