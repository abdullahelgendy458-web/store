import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
export default function CartDrawer() {
  const { items, open, setOpen, change, remove, subtotal } = useCart(); const nav = useNavigate();
  return (<>
    <div className={`overlay ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
    <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer-head"><h3>حقيبة التسوق</h3><button onClick={() => setOpen(false)} aria-label="إغلاق">✕</button></div>
      <div className="drawer-body">
        {!items.length && <p className="muted">حقيبتك فارغة. أضف منتجًا للبدء.</p>}
        {items.map(i => (<div className="line" key={i.productId + i.size + (i.color || '')}>
          <img src={i.image} alt="" />
          <div><b>{i.title}</b><div className="muted">المقاس: {i.size}{i.color ? ` · اللون: ${i.color}` : ''} · {i.price} ج.م</div>
            <div className="qty"><button onClick={() => change(i, -1)}>-</button><span>{i.quantity}</span><button onClick={() => change(i, 1)}>+</button>
              <button className="link" onClick={() => remove(i)}>إزالة</button></div></div>
        </div>))}
      </div>
      <div className="drawer-foot"><div className="row"><span>المجموع الفرعي</span><b>{subtotal} ج.م</b></div>
        <button className="btn" disabled={!items.length} onClick={() => { setOpen(false); nav('/checkout'); }}>إتمام الطلب</button></div>
    </aside>
  </>);
}
