import { useEffect, useState } from 'react';
export default function HeroBanner() {
  const [banners, setBanners] = useState(null); const [i, setI] = useState(0);
  useEffect(() => { fetch('/api/banners').then(r => r.json()).then(setBanners).catch(() => setBanners([])); }, []);
  const n = banners?.length || 0;
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI(x => (x + 1) % n), 5000); return () => clearInterval(t); }, [n]);
  if (!banners) return <section className="hero hero-blank" />;
  if (!n) return (<section className="hero"><div className="hero-content"><h1>ابدأ تحدّيك</h1><p>ملابس وأحذية وأدوات رياضية لأداء أقوى.</p><a href="#shop" className="btn light">تسوق الآن</a></div></section>);
  const b = banners[i % n]; const hasText = !!(b.title || b.subtitle);
  return (<section className={`hero slider ${hasText ? 'has-text' : ''}`}>
    <div className="slides">
      {banners.map((x, k) => <img key={x._id} className={`slide ${k === i ? 'on' : ''}`} src={x.image} alt={x.title || ''} />)}
      {n > 1 && <div className="dots">{banners.map((x, k) => <button key={x._id} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`بانر ${k + 1}`} />)}</div>}
    </div>
    <div className="hero-content" key={b._id}>{b.title && <h1>{b.title}</h1>}{b.subtitle && <p>{b.subtitle}</p>}<a href="#shop" className="btn light">تسوق الآن</a></div>
  </section>);
}
