import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext();
export const useFav = () => useContext(Ctx);
const read = () => { try { return JSON.parse(localStorage.getItem('favs')) || []; } catch { return []; } };
export function FavProvider({ children }) {
  const [ids, setIds] = useState(read);
  useEffect(() => { try { localStorage.setItem('favs', JSON.stringify(ids)); } catch {} }, [ids]);
  const toggle = id => setIds(l => l.includes(String(id)) ? l.filter(x => x !== String(id)) : [...l, String(id)]);
  const has = id => ids.includes(String(id));
  return <Ctx.Provider value={{ ids, toggle, has, count: ids.length }}>{children}</Ctx.Provider>;
}
