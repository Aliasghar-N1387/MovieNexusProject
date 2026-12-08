import { createContext, useCallback, useContext, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';
const Ctx = createContext(null);
export function WatchlistProvider({ children }) {
  const [ids, setIds] = useLocalStorage('movienexus:watchlist', []);
  const toggle = useCallback((id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [id, ...l])), [setIds]);
  const clear = useCallback(() => setIds([]), [setIds]);
  const value = useMemo(() => ({ ids, toggle, clear, has: (id) => ids.includes(id) }), [ids, toggle, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useWatchlist = () => useContext(Ctx);
