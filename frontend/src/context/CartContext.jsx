import { createContext, useContext, useEffect, useState } from 'react';
import { finalPrice } from '../utils.js';
const Ctx = createContext();
export const useCart = () => useContext(Ctx);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; } });
  const [open, setOpen] = useState(false);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);
  const same = (i, id, size, color) => i.productId === id && i.size === size && (i.color || '') === (color || '');
  const add = (p, size, color = '', qty = 1) => {
    const cl = p.colors?.find(x => x.name === color);
    setItems(l => l.find(i => same(i, p._id, size, color))
      ? l.map(i => same(i, p._id, size, color) ? { ...i, quantity: i.quantity + qty } : i)
      : [...l, { productId: p._id, title: p.title, image: cl?.image || p.image, price: finalPrice(p), size, color, quantity: qty }]);
    setOpen(true);
  };
  const change = (it, d) => setItems(l => l.map(i => same(i, it.productId, it.size, it.color) ? { ...i, quantity: i.quantity + d } : i).filter(i => i.quantity > 0));
  const remove = it => setItems(l => l.filter(i => !same(i, it.productId, it.size, it.color)));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  return <Ctx.Provider value={{ items, add, change, remove, clear, count, subtotal, open, setOpen }}>{children}</Ctx.Provider>;
}
