import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const onSearch = (e) => {
    e.preventDefault();
    const q = new FormData(e.target).get("q").trim();
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
    close();
  };

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/catalogue" className="nav__logo" onClick={close}>Kiraana</Link>
        <button className="nav__toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <div className={`nav__menu ${open ? "is-open" : ""}`}>
          <form className="nav__search" onSubmit={onSearch} role="search">
            <input name="q" type="search" placeholder="Search products" aria-label="Search products" />
          </form>
          <nav className="nav__links">
            <NavLink to="/catalogue" onClick={close}>Catalogue</NavLink>
            {user?.role === "user" && (
              <>
                <NavLink to="/cart" onClick={close}>Cart <span className="badge">{count}</span></NavLink>
                <NavLink to="/orders" onClick={close}>My orders</NavLink>
              </>
            )}
            {user?.role === "admin" && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
            {user ? (
              <button className="linklike" onClick={() => { logout(); close(); navigate("/login"); }}>
                Log out ({user.name.split(" ")[0]})
              </button>
            ) : (
              <NavLink to="/login" onClick={close}>Log in</NavLink>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
