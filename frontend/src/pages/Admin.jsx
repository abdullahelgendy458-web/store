import { useCallback, useEffect, useState } from 'react';
import { finalPrice } from '../utils.js';
import { CATS, SHOE_SUBS } from '../categories.js';
const STATUSES = ['قيد المراجعة', 'تم الشحن', 'تم التوصيل'];
const wa = o => { let p = o.phone.replace(/\D/g, ''); if (p.startsWith('0')) p = '20' + p.slice(1);
  return `https://wa.me/${p}?text=${encodeURIComponent(`مرحباً ${o.firstName}، شكراً لطلبك 🖤 إجمالي الطلب ${o.total} ج.م (شامل الشحن، الدفع عند الاستلام). نؤكد معك عنوان التوصيل: ${o.address}، ${o.city}.`)}`; };
const toDataUrl = file => new Promise((res, rej) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { const k = Math.min(1, 1920 / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .85)); };
  img.onerror = () => rej(new Error('الملف ليس صورة صالحة')); img.src = url;
});
const BLANK = { title: '', price: '', discount: 0, category: 'حريمي', family: '', video: '', subcategory: '', stock: '', sizes: 'S,M,L,XL', images: [], colors: '', fabric: '', description: '' };
const toPayload = f => {
  const images = f.images;
  const colors = f.colors.split('\n').map(line => { const [name, image, hex] = line.split('|').map(x => x.trim()); return name ? { name, image: image || '', hex: hex || '#444444' } : null; }).filter(Boolean);
  return { ...f, price: +f.price, discount: +f.discount || 0, sizes: f.sizes.split(',').map(s => s.trim()).filter(Boolean), images, image: images[0], colors };
};
export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('adm') || ''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  const [orders, setOrders] = useState([]); const [products, setProducts] = useState([]); const [rates, setRates] = useState([]);
  const [banners, setBanners] = useState([]); const [bf, setBf] = useState({ title: '', subtitle: '', file: null }); const [bmsg, setBmsg] = useState(''); const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(BLANK); const [pmsg, setPmsg] = useState(''); const [upBusy, setUpBusy] = useState(false); const [vBusy, setVBusy] = useState(false); const [editId, setEditId] = useState(null); const [msg, setMsg] = useState('');
  const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  const load = useCallback(async () => {
    const [o, p, s, bn] = await Promise.all([fetch('/api/orders', { headers: H }), fetch('/api/products'), fetch('/api/shipping'), fetch('/api/banners')]);
    if (o.status === 401) { sessionStorage.removeItem('adm'); setToken(''); return; }
    setOrders(await o.json()); setProducts(await p.json()); setRates(await s.json()); setBanners(await bn.json());
  }, [token]);
  useEffect(() => { if (token) load(); }, [token, load]);
  const login = async e => { e.preventDefault(); const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) }); const d = await r.json();
    if (!r.ok) return setErr(d.error); sessionStorage.setItem('adm', d.token); setToken(d.token); setErr(''); };
  const status = async (id, s) => { await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: H, body: JSON.stringify({ status: s }) }); load(); };
  const uploadImgs = async e => {
    const files = [...e.target.files]; e.target.value = ''; if (!files.length) return; setUpBusy(true); setPmsg('');
    try { for (const file of files) { const data = await toDataUrl(file); const r = await fetch('/api/uploads', { method: 'POST', headers: H, body: JSON.stringify({ data }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setForm(f => ({ ...f, images: [...f.images, d.url] })); } }
    catch (ex) { setPmsg(ex.message || 'فشل رفع الصورة'); } finally { setUpBusy(false); }
  };
  const uploadVideo = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (file.size > 250 * 1024 * 1024) { setPmsg('حجم الفيديو أكبر من 250 ميجا'); return; }
    setVBusy(true); setPmsg('');
    try { const r = await fetch('/api/upload-video', { method: 'POST', headers: { 'Content-Type': file.type, Authorization: `Bearer ${token}` }, body: file }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setForm(f => ({ ...f, video: d.url })); }
    catch (ex) { setPmsg(ex.message || 'فشل رفع الفيديو'); } finally { setVBusy(false); }
  };
  const rmImg = i => setForm(f => ({ ...f, images: f.images.filter((_, k) => k !== i) }));
  const mainImg = i => setForm(f => ({ ...f, images: [f.images[i], ...f.images.filter((_, k) => k !== i)] }));
  const saveP = async e => { e.preventDefault();
    if (!form.images.length) { setPmsg('ارفع صورة واحدة على الأقل للمنتج'); return; } setPmsg('');
    await fetch(editId ? `/api/products/${editId}` : '/api/products', { method: editId ? 'PUT' : 'POST', headers: H, body: JSON.stringify(toPayload(form)) });
    setForm(BLANK); setEditId(null); load(); };
  const edit = p => { setEditId(p._id); window.scrollTo({ top: document.getElementById('pform').offsetTop - 80, behavior: 'smooth' });
    setForm({ title: p.title, price: p.price, discount: p.discount || 0, category: p.category, video: p.video || '', family: p.family || '', subcategory: p.subcategory || '', stock: p.stock ?? '', sizes: p.sizes.join(','), images: (p.images?.length ? p.images : [p.image]).filter(Boolean),
      colors: (p.colors || []).map(c => [c.name, c.image || '', c.hex || ''].join(' | ')).join('\n'), fabric: p.fabric || '', description: p.description || '' }); };
  const del = async id => { if (confirm('حذف هذا المنتج؟')) { await fetch(`/api/products/${id}`, { method: 'DELETE', headers: H }); load(); } };
  const addBanner = async e => { e.preventDefault(); const form = e.currentTarget; if (!bf.file) return; setBusy(true); setBmsg('');
    try { const data = await toDataUrl(bf.file); const r = await fetch('/api/banners', { method: 'POST', headers: H, body: JSON.stringify({ data, title: bf.title, subtitle: bf.subtitle }) });
      if (!r.ok) throw new Error((await r.json()).error); setBf({ title: '', subtitle: '', file: null }); form.reset(); load(); }
    catch (ex) { setBmsg(ex.message || 'فشل رفع الصورة'); } finally { setBusy(false); } };
  const delBanner = async id => { if (confirm('حذف هذا البانر؟')) { await fetch(`/api/banners/${id}`, { method: 'DELETE', headers: H }); load(); } };
  const delOrder = async id => { if (confirm('حذف هذا الطلب نهائياً؟ لا يمكن التراجع.')) { await fetch(`/api/orders/${id}`, { method: 'DELETE', headers: H }); load(); } };
  const saveRates = async () => { await fetch('/api/shipping', { method: 'PUT', headers: H, body: JSON.stringify({ rates }) }); setMsg('تم حفظ أسعار الشحن'); setTimeout(() => setMsg(''), 2500); };
  const setFee = (g, v) => setRates(r => r.map(x => x.governorate === g ? { ...x, fee: v } : x));
  const setAll = v => v !== '' && setRates(r => r.map(x => ({ ...x, fee: +v })));
  if (!token) return <main className="page center"><form className="login" onSubmit={login}><h2>لوحة التحكم</h2><input type="password" required placeholder="كلمة المرور" value={pw} onChange={e => setPw(e.target.value)} />{err && <p className="error">{err}</p>}<button className="btn">دخول</button></form></main>;
  return (<main className="page admin">
    <h2>الطلبات ({orders.length})</h2>
    <p className="muted">عند تغيير حالة الطلب إلى «تم الشحن» بتتخصم الكميات من المخزون، ولو رجّعته «قيد المراجعة» بترجع.</p>
    <div className="orders">{orders.map(o => (<div className="order" key={o._id}>
      <div><b>{o.firstName} {o.lastName}</b> · {o.phone}<div className="muted">{o.address}، {o.city}، {o.governorate} · {new Date(o.createdAt).toLocaleString('ar-EG')}</div>
        <ul>{o.items.map((i, k) => <li key={k}>{i.title}{i.color ? ` - ${i.color}` : ''} ({i.size}) × {i.quantity}</li>)}</ul>
        <div className="muted">الشحن: {o.shipping ?? 0} ج.م</div><b>الإجمالي: {o.total} ج.م</b></div>
      <div className="order-actions"><select value={o.status} onChange={e => status(o._id, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        <a className="btn wa" href={wa(o)} target="_blank" rel="noreferrer">واتساب</a>
        <button className="btn ghost" onClick={() => delOrder(o._id)}>حذف الطلب</button></div></div>))}
      {!orders.length && <p className="muted">لا توجد طلبات بعد.</p>}</div>
    <h2>بانر الصفحة الرئيسية</h2>
    <form className="padd" onSubmit={addBanner}>
      <input required type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setBf({ ...bf, file: e.target.files[0] || null })} />
      <input placeholder="العنوان على البانر (اختياري)" value={bf.title} onChange={e => setBf({ ...bf, title: e.target.value })} />
      <input placeholder="نص فرعي (اختياري)" value={bf.subtitle} onChange={e => setBf({ ...bf, subtitle: e.target.value })} />
      <button className="btn" disabled={busy}>{busy ? 'جارٍ الرفع…' : 'رفع بانر'}</button></form>
    {bmsg && <p className="error">{bmsg}</p>}
    <div className="banner-list">{banners.map(b => <div className="bn" key={b._id}><img src={b.image} alt="" /><span>{b.title || 'بدون عنوان'}</span><button className="link" onClick={() => delBanner(b._id)}>حذف</button></div>)}
      {!banners.length && <p className="muted">لا توجد بانرات، سيظهر البانر الافتراضي. الأفضل صور عريضة (مثلاً 1920×800).</p>}</div>
    <h2 id="pform">{editId ? 'تعديل المنتج' : 'إضافة منتج'}</h2>
    <form className="padd" onSubmit={saveP}>
      <input required placeholder="اسم المنتج" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
      <input required type="number" min="1" placeholder="السعر الأصلي (ج.م)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
      <input type="number" min="0" max="90" placeholder="نسبة الخصم % (0 = بدون عرض)" value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} />
      <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
      {form.category === 'أحذية رياضية' && <select value={form.subcategory} onChange={e => setForm({ ...form, subcategory: e.target.value })}><option value="">نوع الحذاء</option>{SHOE_SUBS.map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</select>}
      <input type="number" min="0" placeholder="الكمية المتاحة (فاضي = غير محدودة)" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
      <input placeholder="المقاسات: S,M,L,XL أو 40,41,42 أو مقاس 5" value={form.sizes} onChange={e => setForm({ ...form, sizes: e.target.value })} />
      <input placeholder="مجموعة الأشكال/الألوان (نفس الاسم للمنتجات المرتبطة)" value={form.family} onChange={e => setForm({ ...form, family: e.target.value })} />
      <input placeholder="الخامة (مثال: بوليستر سريع الجفاف)" value={form.fabric} onChange={e => setForm({ ...form, fabric: e.target.value })} />
      <div className="uploader">
        <label className="up-btn">{upBusy ? 'جارٍ الرفع…' : 'رفع صور المنتج من جهازك'}<input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={uploadImgs} disabled={upBusy} /></label>
        <div className="up-list">{form.images.map((src, i) => <div className={`up-item ${i === 0 ? 'main' : ''}`} key={src + i}><img src={src} alt="" />
          {i === 0 ? <span className="tag">رئيسية</span> : <button type="button" className="mk" onClick={() => mainImg(i)}>اجعلها رئيسية</button>}
          <button type="button" className="rm" onClick={() => rmImg(i)} aria-label="حذف الصورة">✕</button></div>)}</div>
        <div className="up-video"><label className="up-btn">{vBusy ? 'جارٍ رفع الفيديو…' : 'رفع فيديو للمنتج (MP4 أو WEBM، حتى 250 ميجا)'}<input type="file" accept="video/mp4,video/webm" hidden onChange={uploadVideo} disabled={vBusy} /></label>
          {form.video && <div className="up-vprev"><video src={form.video} controls preload="metadata" /><button type="button" className="link" onClick={() => setForm(f => ({ ...f, video: '' }))}>حذف الفيديو</button></div>}</div>
        {pmsg && <p className="error">{pmsg}</p>}</div>
      <textarea rows="3" placeholder="وصف المنتج" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
      <button className="btn">{editId ? 'حفظ التعديل' : 'إضافة'}</button>
      {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(BLANK); }}>إلغاء التعديل</button>}</form>
    <h2>المنتجات ({products.length})</h2>
    <div className="plist">{products.map(p => <div className="row" key={p._id}><span><img src={p.image} alt="" width="40" /> {p.title} · {p.discount > 0 ? `${finalPrice(p)} ج.م بدل ${p.price} (خصم ${p.discount}%)` : `${p.price} ج.م`} · {p.category}{p.subcategory ? ` (${p.subcategory})` : ''}{p.family ? ` · مجموعة: ${p.family}` : ''} · {p.stock === null ? 'كمية غير محدودة' : p.stock === 0 ? <b className="error">نفد المخزون، يمكنك حذفه</b> : `الكمية: ${p.stock}`}</span>
      <span><button className="link" onClick={() => edit(p)}>تعديل</button> <button className="link" onClick={() => del(p._id)}>حذف</button></span></div>)}</div>
    <h2>أسعار الشحن حسب المحافظة</h2>
    <div className="ship-tools"><input type="number" min="0" placeholder="تطبيق سعر واحد على كل المحافظات" onBlur={e => { setAll(e.target.value); e.target.value = ''; }} /></div>
    <div className="ship-grid">{rates.map(r => <label key={r.governorate}><span>{r.governorate}</span><input type="number" min="0" value={r.fee} onChange={e => setFee(r.governorate, e.target.value)} /></label>)}</div>
    <button className="btn" onClick={saveRates}>حفظ أسعار الشحن</button>{msg && <p>{msg}</p>}
    <p><button className="link" onClick={() => { sessionStorage.removeItem('adm'); setToken(''); }}>تسجيل الخروج</button></p>
  </main>);
}
