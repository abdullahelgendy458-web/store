import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFav } from '../context/FavContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
export default function Favorites() {
  const { ids } = useFav(); const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true);
  useEffect(() => { fetch('/api/products').then(r => r.json()).then(setProducts).catch(() => {}).finally(() => setLoading(false)); }, []);
  const list = ids.slice().reverse().map(id => products.find(p => String(p._id) === id)).filter(Boolean);
  return (<main className="shop">
    <h2 className="sec-title">المفضلة{!loading && ` (${list.length})`}</h2>
    {loading ? <div className="grid">{[0, 1, 2, 3].map(k => <div key={k} className="skel" />)}</div>
      : !list.length ? <div className="fav-empty"><p>لسه ما أضفتش أي منتج للمفضلة.</p><p className="muted">اضغط على القلب في أي منتج يعجبك عشان يتحفظ هنا.</p><Link className="btn" to="/">تصفح المنتجات</Link></div>
      : <div className="grid">{list.map(p => <ProductCard key={p._id} p={p} />)}</div>}
  </main>);
}
