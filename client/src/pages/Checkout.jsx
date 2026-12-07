import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../api.js";
import OrderSummary from "../components/OrderSummary.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatINR } from "../utils.js";

export default function Checkout() {
  const { user } = useAuth();
  const { items, reset } = useCart();
  const [form, setForm] = useState({ name: user.name, phone: "", address: "", city: "", state: "", pin: "" });
  const [fields, setFields] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);

  if (order) {
    return (
      <section className="center empty-state">
        <h1>Order placed</h1>
        <p>Your order <strong>#{order._id.slice(-6).toUpperCase()}</strong> for {formatINR(order.total)} is confirmed.</p>
        <p className="muted">Pay with cash when it arrives.</p>
        <p>
          <Link className="btn btn--primary" to="/orders">View my orders</Link>{" "}
          <Link className="btn btn--ghost" to="/catalogue">Continue shopping</Link>
        </p>
      </section>
    );
  }
  if (!items.length) return <Navigate to="/cart" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const place = async () => {
    try {
      setBusy(true);
      setError("");
      setFields({});
      const data = await api("/orders", { method: "POST", body: { shippingAddress: form, paymentMethod: "COD" } });
      reset();
      setOrder(data.order);
    } catch (e) {
      setError(e.message);
      setFields(e.fields || {});
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => {
    const { wide, ...rest } = props;
    return (
      <label className={wide ? "wide" : ""}>{label}
        <input name={name} value={form[name]} onChange={change} aria-invalid={!!fields[name]} {...rest} />
        {fields[name] && <span className="error">{fields[name]}</span>}
      </label>
    );
  };

  return (
    <section>
      <h1>Checkout</h1>
      <div className="cart">
        <div className="checkout">
          <h2>Shipping address</h2>
          <div className="formgrid">
            {field("name", "Full name", { autoComplete: "name" })}
            {field("phone", "Phone", { inputMode: "numeric", maxLength: 10 })}
            {field("address", "Address", { wide: true, autoComplete: "street-address" })}
            {field("city", "City")}
            {field("state", "State")}
            {field("pin", "PIN code", { inputMode: "numeric", maxLength: 6 })}
          </div>
          <h2>Payment method</h2>
          <label className="check"><input type="radio" checked readOnly /> Cash on delivery</label>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
        <OrderSummary>
          <ul className="mini">{items.map((i) => <li key={i.productId}>{i.name} x {i.qty}</li>)}</ul>
          <button className="btn btn--primary btn--block" onClick={place} disabled={busy}>
            {busy ? "Placing order..." : "Place order"}
          </button>
        </OrderSummary>
      </div>
    </section>
  );
}
