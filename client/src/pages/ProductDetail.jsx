import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatINR } from "../utils.js";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setProduct(null);
    setError("");
    api(`/products/${id}`).then((d) => setProduct(d.product)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return (
    <section className="center empty-state">
      <h1>{error}</h1>
      <Link className="btn btn--primary" to="/catalogue">Back to catalogue</Link>
    </section>
  );
  if (!product) return <p className="empty">Loading...</p>;

  const soldOut = product.stock < 1;
  const onAdd = async () => {
    if (!user) return navigate("/login", { state: { from: `/product/${id}` } });
    try {
      setMsg("");
      await add(product._id, qty);
      setMsg("Added to your cart.");
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <section className="detail">
      <div className="detail__img" style={{ background: product.tone }} aria-hidden="true">{product.name.charAt(0)}</div>
      <div>
        <p className="card__cat">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="muted">{product.rating.toFixed(1)} / 5</p>
        <p className="detail__price">{formatINR(product.price)}</p>
        <p>{product.description || "No description available."}</p>
        <p className={soldOut ? "error" : product.stock <= 5 ? "warn" : "muted"}>
          {soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
        </p>
        {user?.role !== "admin" && !soldOut && (
          <div className="detail__buy">
            <label className="inline">Qty
              <input type="number" min="1" max={product.stock} value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, +e.target.value || 1)))} />
            </label>
            <button className="btn btn--primary" onClick={onAdd}>Add to cart</button>
          </div>
        )}
        {msg && <p role="status" className={msg.startsWith("Added") ? "ok" : "error"}>{msg}</p>}
        <p><Link to="/catalogue">Back to catalogue</Link></p>
      </div>
    </section>
  );
}
