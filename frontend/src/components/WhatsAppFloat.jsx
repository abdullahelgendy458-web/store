import { useLocation } from 'react-router-dom';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { waLink } from '../config.js';
export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  const href = waLink(pathname.startsWith('/product/') ? window.location.href : '');
  return <a className="wa-float" href={href} target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا عبر واتساب" title="تواصل معنا عبر واتساب"><WhatsAppIcon size={30} /></a>;
}
