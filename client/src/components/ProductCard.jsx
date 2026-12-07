import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatINR } from "../utils.js";

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const soldOut = product.stock < 1;

  const onAdd = async () => {
    if (!user) return navigate("/login", { state: { from: "/catalogue" } });
    try {
      setError("");
      setState("busy");
      await add(product._id);
      setState("added");
      setTimeout(() => setState("idle"), 1200);
    } catch (e) {
      setError(e.message);
      setState("idle");
    }
  };

  return (
    <article className="card">
      <Link to={`/product/${product._id}`} className="card__img" style={{ background: product.tone }} aria-label={`View ${product.name}`}>
        <span>{product.name.charAt(0)}</span>
      </Link>
      <div className="card__body">
        <p className="card__cat">{product.category}</p>
        <h3 className="card__name"><Link to={`/product/${product._id}`}>{product.name}</Link></h3>
        <p className="card__rating">{product.rating.toFixed(1)} / 5</p>
        <p className="card__price">{formatINR(product.price)}</p>
        {soldOut && <p className="error">Out of stock</p>}
        {!soldOut && product.stock <= 5 && <p className="warn">Only {product.stock} left</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {user?.role !== "admin" && (
          <button className="btn btn--primary btn--block" onClick={onAdd} disabled={soldOut || state === "busy"}>
            {soldOut ? "Out of stock" : state === "added" ? "Added" : "Add to cart"}
          </button>
        )}
      </div>
    </article>
  );
}
