import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import HeartButton from './HeartButton.jsx';
import Price from './Price.jsx';
export default function ProductCard({ p }) {
  const { add } = useCart(); const out = p.stock === 0; const [size, setSize] = useState(p.sizes?.[0] || 'M');
  return (<article className="card">
    <HeartButton id={p._id} className="card-heart" />
    <Link to={`/product/${p._id}`} className="img-wrap" aria-label={p.title}>
      {out && <span className="oos">نفد المخزون</span>}
      {p.discount > 0 && <span className="badge">خصم {p.discount}%</span>}
      <img src={p.image} alt={p.title} loading="lazy" />{p.images?.[1] && <img className="alt" src={p.images[1]} alt="" loading="lazy" />}</Link>
    <h3><Link to={`/product/${p._id}`}>{p.title}</Link></h3><Price p={p} />
    <div className="sizes">{p.sizes.map(s => <button key={s} className={`pill ${s === size ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
    <button className="btn" disabled={out} onClick={() => add(p, size, p.colors?.[0]?.name || '')}>{out ? 'نفد المخزون' : 'أضف إلى الحقيبة'}</button>
  </article>);
}
