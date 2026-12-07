import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { formatINR } from "../../utils.js";
import ProductForm from "./ProductForm.jsx";

function StockCell({ product, onSaved, onError }) {
  const [value, setValue] = useState(product.stock);
  useEffect(() => setValue(product.stock), [product.stock]);
  const dirty = Number(value) !== product.stock;

  const save = async () => {
    try {
      const d = await api(`/admin/products/${product._id}/stock`, { method: "PATCH", body: { stock: Number(value) } });
      onSaved(d.product);
    } catch (e) {
      onError(e.message);
    }
  };

  return (
    <span className="stockcell">
      <input type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Stock for ${product.name}`} />
      {dirty && <button className="btn btn--ghost" onClick={save}>Save</button>}
    </span>
  );
}

export default function InventoryTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product

  const load = () => api("/admin/inventory").then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const remove = async (p) => {
    if (!window.confirm(`Remove "${p.name}" from the catalogue?`)) return;
    try {
      setError("");
      await api(`/admin/products/${p._id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!data) return <p className="empty">{error || "Loading..."}</p>;
  const { summary, products, lowStockThreshold } = data;

  return (
    <div>
      <div className="stats">
        <div><span>{summary.totalProducts}</span>Products</div>
        <div><span>{summary.totalUnits}</span>Units in stock</div>
        <div><span>{summary.lowStock}</span>Low stock (&le; {lowStockThreshold})</div>
        <div><span>{summary.outOfStock}</span>Out of stock</div>
        <div><span>{formatINR(summary.inventoryValue)}</span>Inventory value</div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      {editing ? (
        <ProductForm
          product={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      ) : (
        <p><button className="btn btn--primary" onClick={() => setEditing("new")}>Add product</button></p>
      )}

      <div className="tablewrap">
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}{p.stock === 0 && <span className="pill pill--bad">out</span>}{p.stock > 0 && p.stock <= lowStockThreshold && <span className="pill pill--warn">low</span>}</td>
                <td>{p.category}</td>
                <td>{formatINR(p.price)}</td>
                <td><StockCell product={p} onSaved={load} onError={setError} /></td>
                <td className="actions">
                  <button className="linklike" onClick={() => setEditing(p)}>Edit</button>
                  <button className="linklike danger" onClick={() => remove(p)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
