import { useState } from "react";
import { api } from "../../api.js";

const BLANK = { name: "", category: "", price: "", stock: "", rating: "4", tone: "#4b5563", description: "" };

export default function ProductForm({ product, onSaved, onCancel }) {
  const [form, setForm] = useState(product ? { ...BLANK, ...product } : BLANK);
  const [fields, setFields] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      setError("");
      setFields({});
      const path = product ? `/admin/products/${product._id}` : "/admin/products";
      const d = await api(path, { method: product ? "PUT" : "POST", body: form });
      onSaved(d.product);
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
    } finally {
      setBusy(false);
    }
  };

  const input = (name, label, props = {}) => (
    <label className={props.wide ? "wide" : ""}>{label}
      <input name={name} value={form[name]} onChange={change} aria-invalid={!!fields[name]} {...{ ...props, wide: undefined }} />
      {fields[name] && <span className="error">{fields[name]}</span>}
    </label>
  );

  return (
    <form className="checkout adminform" onSubmit={submit} noValidate>
      <h2>{product ? `Edit: ${product.name}` : "Add a product"}</h2>
      <div className="formgrid">
        {input("name", "Name", { wide: true })}
        {input("category", "Category")}
        {input("price", "Price (Rs.)", { type: "number", min: 0 })}
        {input("stock", "Stock", { type: "number", min: 0, step: 1 })}
        {input("rating", "Rating (0-5)", { type: "number", min: 0, max: 5, step: 0.1 })}
        {input("tone", "Card colour", { type: "color" })}
        <label className="wide">Description
          <textarea name="description" rows="3" value={form.description} onChange={change} />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn--primary" disabled={busy}>{busy ? "Saving..." : "Save product"}</button>{" "}
      <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
    </form>
  );
}
