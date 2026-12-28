import { useFav } from '../context/FavContext.jsx';
export default function HeartButton({ id, className = '' }) {
  const { has, toggle } = useFav(); const on = has(id);
  return (<button type="button" className={`heart ${on ? 'on' : ''} ${className}`} aria-pressed={on} aria-label={on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
    onClick={e => { e.preventDefault(); e.stopPropagation(); toggle(id); }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.800-8 11-8 11z" /></svg>
  </button>);
}
