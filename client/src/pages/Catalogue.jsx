import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { api } from "../api.js";

const PAGE_SIZE = 8;

export default function Catalogue() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [categories, setCategories] = useState([]);
  const [cats, setCats] = useState([]);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { setPage(1); }, [q]);
  useEffect(() => { api("/products/categories").then((d) => setCategories(d.categories)).catch(() => {}); }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const t = setTimeout(() => {
      api("/products", {
        params: { q, category: cats.join(","), maxPrice, minRating: minRating || "", sort: sort === "relevance" ? "" : sort, page, limit: PAGE_SIZE },
      })
        .then((d) => { if (!ignore) { setData(d); setError(""); } })
        .catch((e) => { if (!ignore) setError(e.message); })
        .finally(() => { if (!ignore) setLoading(false); });
    }, 200);
    return () => { ignore = true; clearTimeout(t); };
  }, [q, cats, maxPrice, minRating, sort, page]);

  const toggleCat = (c) => {
    setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
    setPage(1);
  };

  return (
    <section>
      <div className="toolbar">
        <h1>{q ? `Results for "${q}"` : "All products"} <small>({data.total})</small></h1>
        <div className="toolbar__right">
          <button className="btn btn--ghost filter-btn" onClick={() => setFiltersOpen(!filtersOpen)}>Filters</button>
          <label className="inline">Sort by
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="relevance">Relevance</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>

      <div className="catalogue">
        <aside className={`filters ${filtersOpen ? "is-open" : ""}`}>
          <h2>Filters</h2>
          <fieldset>
            <legend>Category</legend>
            {categories.map((c) => (
              <label key={c} className="check">
                <input type="checkbox" checked={cats.includes(c)} onChange={() => toggleCat(c)} /> {c}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Max price: Rs. {maxPrice}</legend>
            <input type="range" min="300" max="5000" step="100" value={maxPrice}
              onChange={(e) => { setMaxPrice(+e.target.value); setPage(1); }} />
          </fieldset>
          <fieldset>
            <legend>Rating</legend>
            {[0, 4, 4.5].map((r) => (
              <label key={r} className="check">
                <input type="radio" name="rating" checked={minRating === r} onChange={() => { setMinRating(r); setPage(1); }} />
                {" "}{r === 0 ? "Any" : `${r} & up`}
              </label>
            ))}
          </fieldset>
        </aside>

        <div>
          {error && <p className="error" role="alert">{error}</p>}
          {loading && !data.products.length ? (
            <p className="empty">Loading products...</p>
          ) : data.products.length ? (
            <div className={`grid ${loading ? "is-loading" : ""}`}>{data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          ) : !error && (
            <p className="empty">No products match your filters. Clear a filter to see more.</p>
          )}
          {data.pages > 1 && (
            <nav className="pager" aria-label="Pagination">
              <button className="btn btn--ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              {Array.from({ length: data.pages }, (_, i) => (
                <button key={i} className={`btn ${page === i + 1 ? "btn--primary" : "btn--ghost"}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
              ))}
              <button className="btn btn--ghost" disabled={page === data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
