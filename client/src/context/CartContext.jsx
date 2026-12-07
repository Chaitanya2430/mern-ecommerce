import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);
const EMPTY = { items: [], count: 0, subtotal: 0, shippingFee: 0, tax: 0, total: 0 };

// The cart lives in the database. This context mirrors it for the logged-in shopper.
export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const isShopper = user?.role === "user";

  useEffect(() => {
    if (!isShopper) return setCart(EMPTY);
    api("/cart").then(setCart).catch(() => {});
  }, [isShopper, user?.id]);

  const value = useMemo(
    () => ({
      items: cart.items,
      count: cart.count,
      subtotal: cart.subtotal,
      shipping: cart.shippingFee,
      tax: cart.tax,
      total: cart.total,
      add: async (productId, qty = 1) => setCart(await api("/cart/items", { method: "POST", body: { productId, qty } })),
      setQty: async (productId, qty) => setCart(await api(`/cart/items/${productId}`, { method: "PATCH", body: { qty } })),
      remove: async (productId) => setCart(await api(`/cart/items/${productId}`, { method: "DELETE" })),
      reset: () => setCart(EMPTY),
    }),
    [cart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
