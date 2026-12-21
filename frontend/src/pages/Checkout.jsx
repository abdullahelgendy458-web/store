import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
const GOVS = ['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج'];
const EMPTY = { contact: '', subscribe: false, country: 'مصر', firstName: '', lastName: '', address: '', city: '', governorate: '', postalCode: '', phone: '' };
export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [f, setF] = useState(() => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem('checkout')) }; } catch { return EMPTY; } });
  const [save, setSave] = useState(!!localStorage.getItem('checkout')); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(null);
  const [rates, setRates] = useState({});
  useEffect(() => { fetch('/api/shipping').then(r => r.json()).then(a => setRates(Object.fromEntries(a.map(x => [x.governorate, x.fee])))).catch(() => {}); }, []);
  const fee = f.governorate in rates ? rates[f.governorate] : null;
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, items: items.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity })) }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      save ? localStorage.setItem('checkout', JSON.stringify({ ...f, subscribe: false })) : localStorage.removeItem('checkout');
      clear(); setDone(d);
    } catch (ex) { setErr(ex.message || 'تعذّر إرسال الطلب. حاول مرة أخرى.'); } finally { setBusy(false); }
  };
  if (done) return <main className="page center"><h1>تم استلام طلبك</h1><p>رقم الطلب: {done.id.slice(-6)} · الإجمالي {done.total} ج.م. سنتواصل معك لتأكيد التوصيل.</p><Link className="btn" to="/">متابعة التسوق</Link></main>;
  if (!items.length) return <main className="page center"><p>حقيبتك فارغة.</p><Link className="btn" to="/">العودة للمتجر</Link></main>;
  return (<main className="page checkout">
    <form onSubmit={submit}>
      <h2>تواصل</h2>
      <input required placeholder="البريد الإلكتروني أو رقم الجوال" value={f.contact} onChange={e => set('contact', e.target.value)} />
      <label className="check"><input type="checkbox" checked={f.subscribe} onChange={e => set('subscribe', e.target.checked)} /> أرسل لي بريدًا إلكترونيًا بالأخبار والعروض</label>
      <h2>التوصيل</h2>
      <select value={f.country} onChange={e => set('country', e.target.value)}><option>مصر</option></select>
      <div className="cols2"><input required placeholder="الاسم الأول" value={f.firstName} onChange={e => set('firstName', e.target.value)} /><input required placeholder="اسم العائلة" value={f.lastName} onChange={e => set('lastName', e.target.value)} /></div>
      <input required placeholder="العنوان" value={f.address} onChange={e => set('address', e.target.value)} />
      <div className="cols3"><input required placeholder="المدينة" value={f.city} onChange={e => set('city', e.target.value)} />
        <select required value={f.governorate} onChange={e => set('governorate', e.target.value)}><option value="">المحافظة</option>{GOVS.map(g => <option key={g}>{g}</option>)}</select>
        <input placeholder="الرمز البريدي (اختياري)" value={f.postalCode} onChange={e => set('postalCode', e.target.value)} /></div>
      <input required type="tel" placeholder="الهاتف" value={f.phone} onChange={e => set('phone', e.target.value)} />
      <label className="check"><input type="checkbox" checked={save} onChange={e => setSave(e.target.checked)} /> احفظ هذه المعلومات لمرة قادمة</label>
      {err && <p className="error">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'جارٍ الإرسال…' : 'تأكيد الطلب (الدفع عند الاستلام)'}</button>
    </form>
    <aside className="summary"><h3>ملخص الطلب</h3>
      {items.map(i => <div className="row" key={i.productId + i.size + (i.color || '')}><span>{i.title} ({i.size}{i.color ? ` · ${i.color}` : ''}) × {i.quantity}</span><span>{i.price * i.quantity} ج.م</span></div>)}
      <div className="row total"><span>المجموع الفرعي</span><span>{subtotal} ج.م</span></div>
      <div className="row"><span>الشحن</span><span>{fee === null ? 'اختر المحافظة' : `${fee} ج.م`}</span></div>
      <div className="row total"><b>الإجمالي</b><b>{subtotal + (fee || 0)} ج.م</b></div><p className="muted">الدفع نقدًا عند الاستلام.</p></aside>
  </main>);
}
