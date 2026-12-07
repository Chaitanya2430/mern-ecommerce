import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { formatINR } from "../../utils.js";

export default function ReturnsTab() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const load = () => api("/admin/returns").then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const decide = async (id, action) => {
    try {
      setError("");
      await api(`/admin/returns/${id}`, { method: "PATCH", body: { action } });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!orders) return <p className="empty">{error || "Loading..."}</p>;
  if (!orders.length) return <p className="empty">No return requests.</p>;

  return (
    <div className="tablewrap">
      {error && <p className="error" role="alert">{error}</p>}
      <table className="table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Refund</th><th>Reason</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>#{o._id.slice(-6).toUpperCase()}</td>
              <td>{o.user?.name || "Deleted user"}</td>
              <td>{o.items.map((i) => `${i.name} x ${i.qty}`).join(", ")}</td>
              <td>{formatINR(o.total)}</td>
              <td>{o.returnReason}</td>
              <td><span className={`pill pill--${o.returnStatus === "approved" ? "ok" : o.returnStatus === "rejected" ? "bad" : "info"}`}>{o.returnStatus}</span></td>
              <td className="actions">
                {o.returnStatus === "requested" && (
                  <>
                    <button className="linklike" onClick={() => decide(o._id, "approve")}>Approve</button>
                    <button className="linklike danger" onClick={() => decide(o._id, "reject")}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
