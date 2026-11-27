// Rendering for DealLedger: the deal list, one deal's page, and the method page.
import { DEALS, VERDICTS, CHECKED_AT } from "./data.js";

export const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const discount = (d) => Math.round((1 - d.sale / d.usual) * 100);
export const saving = (d) => d.usual - d.sale;

// A 0-100 score: mostly the discount, lifted when a source calls the price a
// new low, lowered when the saving depends on a condition.
export function score(d) {
  let s = discount(d) * 1.4;
  if (d.verdict === "New low") s += 18;
  if (d.verdict === "Strong cut") s += 8;
  if (d.verdict === "Check first") s -= 12;
  return Math.max(5, Math.min(99, Math.round(s)));
}

const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function verdictClass(v) {
  return { "New low": "v-low", "Strong cut": "v-strong", "Fair price": "v-fair", "Check first": "v-check" }[v] || "v-fair";
}

export function dealCard(d) {
  return `<article class="card">
    <div class="card-top">
      <span class="badge ${verdictClass(d.verdict)}">${esc(d.verdict)}</span>
      <span class="score" title="DealLedger score: discount depth plus price-history evidence">${score(d)}<small>/100</small></span>
    </div>
    <h3><a href="#/deal/${d.id}">${esc(d.product)}</a></h3>
    <p class="store">${esc(d.store)} · ${esc(d.category)}</p>
    <p class="prices"><strong>${money(d.sale)}</strong> <s>${money(d.usual)}</s> <span class="off">${discount(d)}% off</span></p>
    <p class="save">You save ${money(saving(d))}</p>
    <p class="evidence">${esc(d.evidence)}</p>
    <p class="checked">Checked ${esc(d.checked)} · Source: ${esc(d.source)}</p>
    <p class="actions"><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)}</a>
    <a class="more" href="#/deal/${d.id}">Why this verdict</a></p>
  </article>`;
}

export function listView(state) {
  const cats = ["All categories", ...new Set(DEALS.map((d) => d.category))];
  const stores = ["All stores", ...new Set(DEALS.map((d) => d.store))];
  const rows = filtered(state);
  const best = [...DEALS].sort((a, b) => score(b) - score(a))[0];
  const deep = [...DEALS].sort((a, b) => discount(b) - discount(a))[0];
  const totalSave = DEALS.reduce((t, d) => t + saving(d), 0);
  return `<section class="hero">
    <h1>Real Black Friday deals, checked before they were listed</h1>
    <p class="lede">${DEALS.length} deals read at Amazon, Best Buy, Walmart, Target and Costco — or in a named deals source — on ${CHECKED_AT}. Every card shows the sale price, the usual price, when it was checked, where it was read, and whether it is really a deal.</p>
    <div class="stats">
      <div><strong>${DEALS.length}</strong><span>deals checked</span></div>
      <div><strong>${money(totalSave)}</strong><span>total savings listed</span></div>
      <div><strong>${discount(deep)}% off</strong><span>deepest cut: ${esc(deep.product)}</span></div>
      <div><strong>${score(best)}/100</strong><span>top score: ${esc(best.product)}</span></div>
    </div>
  </section>
  <section class="controls" aria-label="Search and filters">
    <label>Search <input id="q" type="search" placeholder="Try “Sony”, “mixer”, “TV”…" value="${esc(state.q)}"></label>
    <label>Category <select id="cat">${cats.map((c) => `<option ${state.cat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
    <label>Store <select id="store">${stores.map((s) => `<option ${state.store === s ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
    <label>Discount <select id="minoff">
      <option value="0" ${state.minoff === 0 ? "selected" : ""}>Any discount</option>
      <option value="25" ${state.minoff === 25 ? "selected" : ""}>25% off or more</option>
      <option value="40" ${state.minoff === 40 ? "selected" : ""}>40% off or more</option>
      <option value="50" ${state.minoff === 50 ? "selected" : ""}>50% off or more</option>
    </select></label>
    <label>Sort <select id="sort">
      <option value="score" ${state.sort === "score" ? "selected" : ""}>Best score first</option>
      <option value="discount" ${state.sort === "discount" ? "selected" : ""}>Biggest discount</option>
      <option value="saving" ${state.sort === "saving" ? "selected" : ""}>Most money saved</option>
      <option value="price" ${state.sort === "price" ? "selected" : ""}>Lowest price</option>
    </select></label>
    <button id="reset" type="button">Reset filters</button>
  </section>
  <p class="count" role="status">Showing ${rows.length} of ${DEALS.length} deals</p>
  <section class="grid">${rows.length ? rows.map(dealCard).join("") : `<p class="empty">No deal matches those filters. <a href="#/">Show every deal</a>.</p>`}</section>
  <section class="legend">
    <h2>What the verdicts mean</h2>
    ${Object.entries(VERDICTS).map(([k, v]) => `<p><span class="badge ${verdictClass(k)}">${esc(k)}</span> ${esc(v)}</p>`).join("")}
  </section>`;
}

export function filtered(state) {
  const q = state.q.trim().toLowerCase();
  let rows = DEALS.filter((d) =>
    (!q || `${d.product} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
    (state.cat === "All categories" || d.category === state.cat) &&
    (state.store === "All stores" || d.store === state.store) &&
    discount(d) >= state.minoff);
  const by = {
    score: (a, b) => score(b) - score(a),
    discount: (a, b) => discount(b) - discount(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.sale - b.sale,
  };
  return rows.sort(by[state.sort] || by.score);
}

export function dealView(d) {
  const sameCat = DEALS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<article class="detail">
    <p><a href="#/">← All deals</a></p>
    <span class="badge ${verdictClass(d.verdict)}">${esc(d.verdict)}</span>
    <h1>${esc(d.product)}</h1>
    <p class="store">${esc(d.store)} · ${esc(d.category)} · DealLedger score ${score(d)}/100</p>
    <p class="prices big"><strong>${money(d.sale)}</strong> <s>${money(d.usual)}</s> <span class="off">${discount(d)}% off</span></p>
    <p class="save">You save ${money(saving(d))} against the usual price.</p>
    <h2>Is it really a deal?</h2>
    <p>${esc(d.evidence)}</p>
    <p>${esc(d.note)}</p>
    <h2>How this price was checked</h2>
    <ul>
      <li>Price read: ${esc(d.checked)}</li>
      <li>Read at: ${esc(d.source)}</li>
      <li>Sale price ${money(d.sale)}; usual price ${money(d.usual)}; discount ${discount(d)}% (the two prices agree: ${money(d.usual)} − ${money(d.sale)} = ${money(saving(d))}).</li>
    </ul>
    <p><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)}</a></p>
    <p class="checked">Prices move during Black Friday weekend. If the store shows a different price now, trust the store.</p>
    ${sameCat.length ? `<h2>More ${esc(d.category)} deals</h2><section class="grid">${sameCat.map(dealCard).join("")}</section>` : ""}
  </article>`;
}

export function methodView() {
  return `<article class="detail">
    <p><a href="#/">← All deals</a></p>
    <h1>How prices were checked</h1>
    <p>Every deal on DealLedger was read on 27 Nov 2026 (WIB), during Black Friday itself, at the store named on the card or in a deals source that names the store. Nothing is listed from memory, and no price is copied from an earlier sale.</p>
    <h2>The rules each deal had to pass</h2>
    <ul>
      <li><strong>Named product, named store.</strong> Vague listings (“headphones up to 50% off”) are not deals and are not listed.</li>
      <li><strong>Prices that add up.</strong> The discount on every card is computed from its two prices, and the detail page shows the subtraction.</li>
      <li><strong>A check time and a source.</strong> Each card says when the price was read and where — a store page, or a source such as CNN Underscored, Cord Cutters News, 9to5Toys, Topsave or Hunt4Freebies.</li>
      <li><strong>An honest verdict.</strong> “New low” is used only when a source calls the price the lowest it has tracked. Routine cuts are labelled “Fair price”, and savings that depend on a membership or another condition are labelled “Check first”.</li>
      <li><strong>Store links open the product.</strong> Links go to the product at the store, not to a search page or a homepage.</li>
    </ul>
    <h2>The score</h2>
    <p>The 0–100 score starts from the discount depth, rises when a source reports a new low, and falls when the saving depends on a condition. It is a sorting aid, not a promise: the evidence sentence on each card is the reason behind the number.</p>
    <h2>What can go wrong</h2>
    <p>Black Friday prices change by the hour and doorbusters sell out. A price read at 13:45 WIB may be gone by the evening. DealLedger therefore prints the check time on every card and tells you to trust the store's current price over this page.</p>
  </article>`;
}
