import { useState } from "react";
import InventoryTab from "./admin/InventoryTab.jsx";
import OrdersTab from "./admin/OrdersTab.jsx";
import ReturnsTab from "./admin/ReturnsTab.jsx";

const TABS = [["inventory", "Inventory", InventoryTab], ["orders", "Orders", OrdersTab], ["returns", "Returns", ReturnsTab]];

export default function Admin() {
  const [tab, setTab] = useState("inventory");
  const Active = TABS.find((t) => t[0] === tab)[2];
  return (
    <section>
      <h1>Admin dashboard</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <Active />
    </section>
  );
}
