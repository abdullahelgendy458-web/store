import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { SHOE_SUBS } from '../categories.js';
import { finalPrice } from '../utils.js';
import HeartButton from '../components/HeartButton.jsx';
import Related from '../components/Related.jsx';
const SHOE_GUIDE = [['40', 25], ['41', 25.7], ['42', 26.5], ['43', 27.2], ['44', 28], ['45', 28.7]];
export default function ProductPage() {
  const { id } = useParams(); const { add, setOpen } = useCart(); const nav = useNavigate(); const top = useRef(null);
  const [p, setP] = useState(null); const [notFound, setNotFound] = useState(false);
  const [img, setImg] = useState(0); const [size, setSize] = useState(''); const [qty, setQty] = useState(1);
  const [shareOpen, setShareOpen] = useState(false); const [note, setNote] = useState('');
  useEffect(() => { top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [id]);
  useEffect(() => {
    setNotFound(false); setImg(0); setQty(1); setShareOpen(false);
    fetch(`/api/products/${id}`).then(r => r.ok ? r.json() : Promise.reject()).then(d => { setP(d); setSize(d.sizes[0] || ''); }).catch(() => setNotFound(true));
  }, [id]);
  useEffect(() => { if (!shareOpen) return; const f = () => setShareOpen(false); document.addEventListener('click', f); return () => document.removeEventListener('click', f); }, [shareOpen]);
  if (notFound) return <main className="page center"><p>المنتج غير موجود.</p><Link className="btn" to="/">العودة للمتجر</Link></main>;
  if (!p) return <main className="page"><p className="muted">جارٍ التحميل…</p></main>;

  const imgs = p.images?.length ? p.images : [p.image];
  const out = p.stock === 0, maxQty = p.stock ?? 99, low = p.stock > 0 && p.stock <= 5;
  const isShoe = p.category === 'أحذية رياضية'; const hasLetters = p.sizes.some(s => ['S', 'M', 'L', 'XL', 'XXL'].includes(s));
  const sub = SHOE_SUBS.find(x => x.key === p.subcategory)?.label || p.subcategory;
  const url = window.location.href;
  const flash = m => { setNote(m); setTimeout(() => setNote(''), 2200); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch {} t.remove(); }
    flash('تم نسخ الرابط');
  };
  const nativeShare = () => navigator.share({ title: p.title, url }).catch(() => {});
  const buyNow = () => { add(p, size, '', qty); setOpen(false); nav('/checkout'); };

  return (<main className="page pwrap"><div className="product" ref={top}>
    <div className="gallery">
      {imgs.length > 1 && <div className="thumbs">{imgs.map((src, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`صورة ${i + 1}`}><img src={src} alt="" /></button>)}</div>}
      <div className="main-img">
        <div className="fav-share"><HeartButton id={p._id} />
          <button onClick={e => { e.stopPropagation(); setShareOpen(o => !o); }} aria-label="مشاركة رابط الصفحة"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.600 10.600l6.800-4M8.600 13.400l6.800 4" /></svg></button>
        </div>
        {shareOpen && <div className="share-pop" onClick={e => e.stopPropagation()}>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${p.title} ${url}`)}`} target="_blank" rel="noreferrer" onClick={() => setShareOpen(false)}>واتساب</a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" onClick={() => setShareOpen(false)}>فيسبوك</a>
          <button onClick={() => { copy(); setShareOpen(false); }}>نسخ الرابط</button>
          {typeof navigator.share === 'function' && <button onClick={() => { nativeShare(); setShareOpen(false); }}>مشاركة عبر تطبيق…</button>}
        </div>}
        {note && <span className="note">{note}</span>}
        <img key={imgs[img]} src={imgs[img]} alt={p.title} />
      </div>
    </div>
    <div className="info">
      <Link to="/" className="muted">← العودة للمتجر</Link>
      <h1>{p.title}</h1>
      <span className="chip">{p.category}{sub ? ` · ${sub}` : ''}</span>
      <div className="price-row">
        <span className="now">{finalPrice(p)} ج.م</span>
        {p.discount > 0 && <><s className="old">{p.price} ج.م</s><span className="save">وفّر {p.discount}%</span></>}
      </div>
      {p.variants?.length > 1 && <div><b className="lbl">الأشكال المتاحة</b>
        <div className="variants">{p.variants.map(v => <Link key={v._id} to={`/product/${v._id}`} title={v.title} className={v._id === p._id ? 'on' : ''}><img src={v.image} alt={v.title} /></Link>)}</div></div>}
      <div><b className="lbl">المقاس: {size}</b><div className="sizes sizes-lg">{p.sizes.map(s => <button key={s} className={`pill ${s === size ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div></div>
      {out && <p className="low"><span className="bang">!</span> نفد المخزون</p>}
      {low && <p className="low"><span className="bang">!</span> الوحدات المتبقية: {p.stock}</p>}
      <div><b className="lbl">الكمية</b>
        <div className="qty-box"><button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="إنقاص">−</button><span>{qty}</span><button onClick={() => setQty(q => Math.min(maxQty, q + 1))} disabled={qty >= maxQty || out} aria-label="زيادة">+</button></div></div>
      <div className="cta"><button className="btn" disabled={out} onClick={buyNow}>شراء الآن</button><button className="btn ghost" disabled={out} onClick={() => add(p, size, '', qty)}>إضافة إلى السلة</button></div>
      <section><h3>تفاصيل المنتج</h3><p>{p.description || 'لا يوجد وصف.'}</p><p><b>الخامة:</b> {p.fabric}</p>
        {p.video && <video className="pvideo" src={p.video} controls playsInline preload="metadata" poster={imgs[0]} />}</section>
      {isShoe && <section><h3>دليل المقاسات</h3>
        <table className="guide"><thead><tr><th>المقاس (EU)</th>{SHOE_GUIDE.map(r => <th key={r[0]}>{r[0]}</th>)}</tr></thead>
          <tbody><tr><td>طول القدم (سم)</td>{SHOE_GUIDE.map(r => <td key={r[0]}>{r[1]}</td>)}</tr></tbody></table></section>}
      {hasLetters && !isShoe && <section><h3>دليل المقاسات</h3>
        <table className="guide"><thead><tr><th>المقاس</th><th>الصدر (سم)</th><th>الطول (سم)</th></tr></thead>
          <tbody><tr><td>S</td><td>96</td><td>68</td></tr><tr><td>M</td><td>102</td><td>70</td></tr><tr><td>L</td><td>108</td><td>72</td></tr><tr><td>XL</td><td>114</td><td>74</td></tr></tbody></table></section>}
    </div>
  </div>
    <Related id={p._id} />
  </main>);
}
