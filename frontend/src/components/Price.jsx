import { finalPrice } from '../utils.js';
export default function Price({ p }) {
  return p.discount > 0
    ? <div className="price"><span className="now">{finalPrice(p)} ج.م</span> <s className="old">{p.price} ج.م</s></div>
    : <div className="price">{p.price} ج.م</div>;
}
