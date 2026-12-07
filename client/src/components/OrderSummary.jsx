import { useCart } from "../context/CartContext.jsx";
import { formatINR } from "../utils.js";

export default function OrderSummary({ children }) {
  const { subtotal, shipping, tax, total } = useCart();
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      <dl>
        <div><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd>{shipping ? formatINR(shipping) : "Free"}</dd></div>
        <div><dt>GST (18%)</dt><dd>{formatINR(tax)}</dd></div>
        <div className="summary__total"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
      </dl>
      {children}
    </aside>
  );
}
