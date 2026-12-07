import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { formatINR } from "../utils.js";

const STATUS_CLASS = { placed: "info", shipped: "info", delivered: "ok", cancelled: "bad", returned: "bad" };

function OrderCard({ order, onChange }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const requestReturn = async () => {
    try {
      setError("");
      const d = await api(`/orders/${order._id}/return`, { method: "POST", body: { reason } });
      onChange(d.order);
      setOpen(false);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <li className="ordercard">
      <div className="ordercard__head">
        <strong>Order #{order._id.slice(-6).toUpperCase()}</strong>
        <span className={`pill pill--${STATUS_CLASS[order.status]}`}>{order.status}</span>
        <span className="muted">{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
        <strong className="ordercard__total">{formatINR(order.total)}</strong>
      </div>
      <ul className="mini">{order.items.map((i, k) => <li key={k}>{i.name} x {i.qty} ({formatINR(i.price)} each)</li>)}</ul>
      <p className="muted">Pay on delivery to {order.shippingAddress.name}, {order.shippingAddress.city}</p>

      {order.returnStatus !== "none" && (
        <p>Return: <span className={`pill pill--${order.returnStatus === "approved" ? "ok" : order.returnStatus === "rejected" ? "bad" : "info"}`}>{order.returnStatus}</span></p>
      )}
      {order.status === "delivered" && order.returnStatus === "none" && !open && (
        <button className="btn btn--ghost" onClick={() => setOpen(true)}>Request return</button>
      )}
      {open && (
        <div className="returnbox">
          <label>Why are you returning this?
            <textarea rows="2" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn--primary" onClick={requestReturn}>Submit request</button>{" "}
          <button className="btn btn--ghost" onClick={() => setOpen(false)}>Cancel</button>
        </div>
      )}
    </li>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/orders").then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!orders) return <p className="empty">Loading...</p>;
  if (!orders.length) return (
    <section className="center empty-state">
      <h1>No orders yet</h1>
      <Link className="btn btn--primary" to="/catalogue">Start shopping</Link>
    </section>
  );

  return (
    <section>
      <h1>My orders</h1>
      <ul className="cartlist">
        {orders.map((o) => (
          <OrderCard key={o._id} order={o} onChange={(n) => setOrders(orders.map((x) => (x._id === n._id ? n : x)))} />
        ))}
      </ul>
    </section>
  );
}
