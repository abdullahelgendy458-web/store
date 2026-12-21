import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import Price from '../components/Price.jsx';
import Related from '../components/Related.jsx';
const SHOE_GUIDE = [['40', 25], ['41', 25.7], ['42', 26.5], ['43', 27.2], ['44', 28], ['45', 28.7]];
export default function ProductPage() {
  const { id } = useParams(); const { add } = useCart();
  const [p, setP] = useState(null); const [notFound, setNotFound] = useState(false);
  const top = useRef(null);
  const [img, setImg] = useState(0); const [size, setSize] = useState(''); const [color, setColor] = useState('');
  useEffect(() => { top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [id]);
  useEffect(() => {
    setNotFound(false); setImg(0);
    fetch(`/api/products/${id}`).then(r => r.ok ? r.json() : Promise.reject()).then(d => { setP(d); setSize(d.sizes[0] || ''); setColor(d.colors?.[0]?.name || ''); }).catch(() => setNotFound(true));
  }, [id]);
  if (notFound) return <main className="page center"><p>المنتج غير موجود.</p><Link className="btn" to="/">العودة للمتجر</Link></main>;
  if (!p) return <main className="page"><p className="muted">جارٍ التحميل…</p></main>;
  const isShoe = p.category === 'أحذية رياضية'; const hasLetters = p.sizes.some(s => ['S', 'M', 'L', 'XL', 'XXL'].includes(s));
  const imgs = p.images?.length ? p.images : [p.image];
  return (<main className="page pwrap"><div className="product" ref={top}>
    <div className="gallery">
      <div className="main-img">{p.discount > 0 && <span className="badge">خصم {p.discount}%</span>}<img key={imgs[img]} src={imgs[img]} alt={p.title} /></div>
      {imgs.length > 1 && <div className="thumbs">{imgs.map((src, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`صورة ${i + 1}`}><img src={src} alt="" /></button>)}</div>}
    </div>
    <div className="info">
      <Link to="/" className="muted">← العودة للمتجر</Link>
      <h1>{p.title}</h1><Price p={p} /><p className="muted">الفئة: {p.category}</p>
      {p.colors?.length > 0 && <div><b>اللون: {color}</b><div className="swatches">{p.colors.map(c => <button key={c.name} title={c.name} aria-label={c.name} className={c.name === color ? 'on' : ''} style={{ background: c.hex }} onClick={() => setColor(c.name)} />)}</div></div>}
      <div><b>المقاس</b><div className="sizes">{p.sizes.map(s => <button key={s} className={`pill ${s === size ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div></div>
      <button className="btn" onClick={() => add(p, size, color)}>أضف إلى الحقيبة</button>
      <section><h3>تفاصيل المنتج</h3><p>{p.description || 'لا يوجد وصف.'}</p><p><b>الخامة:</b> {p.fabric}</p></section>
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
