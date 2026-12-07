import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { formatINR } from "../utils.js";

export default function CartItem({ item }) {
  const { setQty, remove } = useCart();
  const [error, setError] = useState("");

  const run = async (fn) => {
    try {
      setError("");
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <li className="cartitem">
      <div className="cartitem__img" style={{ background: item.tone }} aria-hidden="true">{item.name.charAt(0)}</div>
      <div className="cartitem__info">
        <h3>{item.name}</h3>
        <p className="muted">{formatINR(item.price)} each</p>
        <button className="linklike" onClick={() => run(() => remove(item.productId))}>Remove</button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <div className="stepper" aria-label={`Quantity for ${item.name}`}>
        <button onClick={() => run(() => setQty(item.productId, item.qty - 1))} aria-label="Decrease quantity">-</button>
        <span>{item.qty}</span>
        <button onClick={() => run(() => setQty(item.productId, item.qty + 1))} aria-label="Increase quantity" disabled={item.qty >= item.stock}>+</button>
      </div>
      <p className="cartitem__total">{formatINR(item.price * item.qty)}</p>
    </li>
  );
}
