import { Link, useNavigate } from "react-router-dom";
import CartItem from "../components/CartItem.jsx";
import OrderSummary from "../components/OrderSummary.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { items, count } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <section className="center empty-state">
        <h1>Your cart is empty</h1>
        <p className="muted">Add something from the catalogue to get started.</p>
        <Link className="btn btn--primary" to="/catalogue">Continue shopping</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Shopping cart <small>({count} {count === 1 ? "item" : "items"})</small></h1>
      <div className="cart">
        <ul className="cartlist">{items.map((i) => <CartItem key={i.productId} item={i} />)}</ul>
        <OrderSummary>
          <button className="btn btn--primary btn--block" onClick={() => navigate("/checkout")}>Proceed to checkout</button>
        </OrderSummary>
      </div>
      <p><Link to="/catalogue">Continue shopping</Link></p>
    </section>
  );
}
