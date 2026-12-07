import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { formatINR } from "../../utils.js";

const NEXT = { placed: [["shipped", "Mark shipped"], ["cancelled", "Cancel"]], shipped: [["delivered", "Mark delivered"], ["cancelled", "Cancel"]] };

export default function OrdersTab() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const load = () => api("/admin/orders").then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try {
      setError("");
      await api(`/admin/orders/${id}/status`, { method: "PATCH", body: { status } });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!orders) return <p className="empty">{error || "Loading..."}</p>;
  if (!orders.length) return <p className="empty">No orders yet.</p>;

  return (
    <div className="tablewrap">
      {error && <p className="error" role="alert">{error}</p>}
      <table className="table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>#{o._id.slice(-6).toUpperCase()}<br /><span className="muted">{new Date(o.createdAt).toLocaleDateString("en-IN")}</span></td>
              <td>{o.user?.name || "Deleted user"}<br /><span className="muted">{o.user?.email}</span></td>
              <td>{o.items.map((i) => `${i.name} x ${i.qty}`).join(", ")}</td>
              <td>{formatINR(o.total)}</td>
              <td><span className="pill">{o.status}</span></td>
              <td className="actions">
                {(NEXT[o.status] || []).map(([s, label]) => (
                  <button key={s} className={`linklike ${s === "cancelled" ? "danger" : ""}`} onClick={() => setStatus(o._id, s)}>{label}</button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
