import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Price from './Price.jsx';
function Carousel({ title, items }) {
  const ref = useRef(null); const [page, setPage] = useState(0); const [pages, setPages] = useState(1);
  const measure = () => { const el = ref.current; if (!el) return; const w = el.clientWidth || 1;
    setPages(Math.max(1, Math.ceil((el.scrollWidth - 4) / w))); setPage(Math.round(Math.abs(el.scrollLeft) / w)); };
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }, [items]);
  const go = d => { const el = ref.current; const rtl = getComputedStyle(el).direction === 'rtl'; el.scrollBy({ left: (rtl ? -d : d) * el.clientWidth * .9, behavior: 'smooth' }); };
  return (<section className="rel"><h2>{title}</h2>
    <div className="car">
      {page > 0 && <button className="car-arrow prev" onClick={() => go(-1)} aria-label="السابق">›</button>}
      {page < pages - 1 && <button className="car-arrow next" onClick={() => go(1)} aria-label="التالي">‹</button>}
      <div className="car-track" ref={ref} onScroll={measure}>
        {items.map(p => <Link key={p._id} to={`/product/${p._id}`} className="rc">
          <div className="im">{p.discount > 0 && <span className="badge">-{p.discount}%</span>}<img src={p.image} alt={p.title} loading="lazy" /></div>
          <span className="t">{p.title}</span><Price p={p} /><span className="muted">{p.category}</span></Link>)}
      </div>
      {pages > 1 && <div className="dashes">{Array.from({ length: pages }, (_, i) => <i key={i} className={i === page ? 'on' : ''} />)}</div>}
    </div></section>);
}
export default function Related({ id }) {
  const [d, setD] = useState({ similar: [], alsoBought: [] });
  useEffect(() => { fetch(`/api/products/${id}/related`).then(r => r.ok ? r.json() : Promise.reject()).then(setD).catch(() => setD({ similar: [], alsoBought: [] })); }, [id]);
  return (<>{d.similar.length > 0 && <Carousel key={'s' + id} title="قد يعجبك هذا أيضاً" items={d.similar} />}
    {d.alsoBought.length > 0 && <Carousel key={'b' + id} title="اشترى الآخرون أيضاً" items={d.alsoBought} />}</>);
}
