import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as cartApi from '../api/cart';
import { useAuth } from './AuthContext';
import { useNetworkStatus } from './NetworkStatusContext';
import { CACHE_KEYS, readCache, writeCache } from '../utils/cache';

const CartContext = createContext(null);

/** Local cart is an untrusted offline cache; the server always owns totals. */
export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { online } = useNetworkStatus();
  const [items, setItems] = useState(() => readCache(CACHE_KEYS.cart, []));
  const [summary, setSummary] = useState(null); // authoritative totals from API
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const persist = useCallback((next) => {
    setItems(next);
    writeCache(CACHE_KEYS.cart, next);
  }, []);

  const sync = useCallback(async () => {
    if (!online || !isAuthenticated) return;
    setSyncing(true);
    try {
      const { data } = await cartApi.getCart();
      const serverItems = data?.items ?? data ?? [];
      persist(Array.isArray(serverItems) ? serverItems : []);
      setSummary(data?.summary ?? null);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setSyncing(false);
    }
  }, [online, isAuthenticated, persist]);

  useEffect(() => {
    sync();
  }, [sync]);

  const optimistic = useCallback(
    async (nextItems, mutation) => {
      const previous = itemsRef.current;
      persist(nextItems);
      setError(null);
      if (!online || !isAuthenticated) return; // offline queue stays local only
      try {
        const { data } = await mutation();
        if (data?.items) persist(data.items);
        setSummary(data?.summary ?? summary);
      } catch (err) {
        persist(previous); // rollback on server conflict / stock error
        setError(err);
        throw err;
      }
    },
    [online, isAuthenticated, persist, summary],
  );

  const addItem = useCallback(
    (product, quantity = 1) => {
      const existing = itemsRef.current.find((i) => i.productId === product.id);
      const next = existing
        ? itemsRef.current.map((i) =>
            i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i,
          )
        : [
            ...itemsRef.current,
            {
              productId: product.id,
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image || product.imageUrl,
              quantity,
            },
          ];
      return optimistic(next, () => cartApi.addCartItem({ productId: product.id, quantity }));
    },
    [optimistic],
  );

  const changeQuantity = useCallback(
    (productId, quantity) => {
      const qty = Math.max(1, Number(quantity) || 1);
      const next = itemsRef.current.map((i) =>
        i.productId === productId ? { ...i, quantity: qty } : i,
      );
      return optimistic(next, () => cartApi.updateCartItem(productId, qty));
    },
    [optimistic],
  );

  const removeItem = useCallback(
    (productId) => {
      const next = itemsRef.current.filter((i) => i.productId !== productId);
      return optimistic(next, () => cartApi.removeCartItem(productId));
    },
    [optimistic],
  );

  const clear = useCallback(() => {
    persist([]);
    setSummary(null);
    if (online && isAuthenticated) cartApi.clearCart().catch((err) => setError(err));
  }, [persist, online, isAuthenticated]);

  const count = useMemo(
    () => items.reduce((total, item) => total + (Number(item.quantity) || 0), 0),
    [items],
  );
  const localSubtotal = useMemo(
    () => items.reduce((total, item) => total + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count,
      localSubtotal,
      summary,
      syncing,
      error,
      addItem,
      changeQuantity,
      removeItem,
      clear,
      sync,
      canCheckout: online && isAuthenticated && items.length > 0,
    }),
    [items, count, localSubtotal, summary, syncing, error, addItem, changeQuantity, removeItem, clear, sync, online, isAuthenticated],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
