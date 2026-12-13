import React from "react";
import { Badge } from "./Badge.jsx";
import { CardLine } from "./CardLine.jsx";
import { currency } from "../utils/format.js";

export function CardsView({ items, type }) {
  return (
    <div className="cards-grid">
      {items.map((item, index) => {
        if (type === "expenses") {
          return (
            <article className="info-card" key={`${item.trip}-${item.type}-${index}`}>
              <div className="panel-header"><h3>{item.type}</h3><span className="badge neutral">{currency.format(item.amount)}</span></div>
              <CardLine label="Trip" value={item.trip} />
              <CardLine label="Owner" value={item.owner} />
              <CardLine label="Note" value={item.note} />
            </article>
          );
        }
        if (type === "vendors") {
          return (
            <article className="info-card" key={`${item.id || item.name}-${index}`}>
              <div className="panel-header"><h3>{item.name}</h3><Badge status={item.status || "active"} /></div>
              <p className="route">{item.category}</p>
              <CardLine label="Balance" value={currency.format(item.balance)} />
              <CardLine label="Terms" value={item.terms} />
            </article>
          );
        }
        return (
          <article className="info-card" key={`${item.unit}-${item.issue}-${index}`}>
            <div className="panel-header"><h3>{item.unit}</h3><Badge status={item.status} /></div>
            <p className="route">{item.issue}</p>
            <CardLine label="Vendor" value={item.vendor} />
            <CardLine label="Cost" value={currency.format(item.cost)} />
          </article>
        );
      })}
    </div>
  );
}
