// DealLedger router: hash routes for the list, one deal, and the method page.
import { DEALS } from "./data.js";
import { listView, dealView, methodView } from "./views.js";

const state = { q: "", cat: "All categories", store: "All stores", minoff: 0, sort: "score" };
const app = document.getElementById("app");

function render() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  if (dealMatch) {
    const deal = DEALS.find((d) => d.id === dealMatch[1]);
    app.innerHTML = deal ? dealView(deal) : `<p class="empty">That deal is not on this page. <a href="#/">Show every deal</a>.</p>`;
  } else if (hash === "#/method") {
    app.innerHTML = methodView();
  } else {
    app.innerHTML = listView(state);
    wireControls();
  }
  window.scrollTo(0, 0);
}

function wireControls() {
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  const reset = document.getElementById("reset");
  if (!q) return;
  q.addEventListener("input", () => { state.q = q.value; refreshList(); });
  cat.addEventListener("change", () => { state.cat = cat.value; refreshList(); });
  store.addEventListener("change", () => { state.store = store.value; refreshList(); });
  minoff.addEventListener("change", () => { state.minoff = Number(minoff.value); refreshList(); });
  sort.addEventListener("change", () => { state.sort = sort.value; refreshList(); });
  reset.addEventListener("click", () => {
    Object.assign(state, { q: "", cat: "All categories", store: "All stores", minoff: 0, sort: "score" });
    render();
  });
}

// Re-render only the results region so typing in search keeps focus.
function refreshList() {
  const keep = document.activeElement && document.activeElement.id;
  const pos = keep === "q" ? document.getElementById("q").selectionStart : null;
  app.innerHTML = listView(state);
  wireControls();
  if (keep) {
    const el = document.getElementById(keep);
    if (el) { el.focus(); if (pos !== null && el.setSelectionRange) el.setSelectionRange(pos, pos); }
  }
}

window.addEventListener("hashchange", render);
render();
