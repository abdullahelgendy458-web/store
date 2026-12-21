import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
export default function ProductModal({ p, onClose }) {
  const { add } = useCart(); const [size, setSize] = useState(p.sizes[0]);
  return (<div className="modal-back" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
    <button className="x" onClick={onClose} aria-label="إغلاق">✕</button>
    <img src={p.image} alt={p.title} />
    <div className="modal-info"><h2>{p.title}</h2><div className="price">{p.price} ج.م</div>
      <p>{p.description}</p><p><b>الخامة:</b> {p.fabric}</p>
      <div className="sizes">{p.sizes.map(s => <button key={s} className={`pill ${s === size ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
      <table className="guide"><thead><tr><th>المقاس</th><th>الصدر (سم)</th><th>الطول (سم)</th></tr></thead>
        <tbody><tr><td>S</td><td>96</td><td>68</td></tr><tr><td>M</td><td>102</td><td>70</td></tr><tr><td>L</td><td>108</td><td>72</td></tr><tr><td>XL</td><td>114</td><td>74</td></tr></tbody></table>
      <button className="btn" onClick={() => { add(p, size); onClose(); }}>أضف إلى الحقيبة</button></div>
  </div></div>);
}
