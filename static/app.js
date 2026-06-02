const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const fmtPct = (v) => (v >= 0 ? "+" : "") + v.toFixed(2) + "%";

function showError(msg) {
  const el = document.getElementById("error-banner");
  el.textContent = msg;
  el.classList.remove("hidden");
}

function clearError() {
  document.getElementById("error-banner").classList.add("hidden");
}

async function loadHoldings() {
  clearError();
  try {
    const res = await fetch("/api/holdings");
    if (!res.ok) throw new Error("Failed to load holdings");
    const data = await res.json();
    renderSummary(data.summary);
    renderTable(data.holdings);
  } catch (e) {
    showError("Could not load portfolio. " + e.message);
  }
}

function renderSummary(summary) {
  const section = document.getElementById("summary");
  const hasData = summary.total_current_value > 0 || summary.total_cost_basis !== null;
  if (!hasData) {
    section.classList.add("hidden");
    return;
  }
  section.classList.remove("hidden");

  document.getElementById("summary-value").textContent =
    summary.total_current_value !== null ? fmt.format(summary.total_current_value) : "—";

  document.getElementById("summary-cost").textContent =
    summary.total_cost_basis !== null ? fmt.format(summary.total_cost_basis) : "—";

  const gainEl = document.getElementById("summary-gain");
  if (summary.total_gain_loss !== null) {
    const pct = summary.total_gain_loss_pct !== null ? ` (${fmtPct(summary.total_gain_loss_pct)})` : "";
    gainEl.textContent = fmt.format(summary.total_gain_loss) + pct;
    gainEl.className = "value " + (summary.total_gain_loss >= 0 ? "positive" : "negative");
  } else {
    gainEl.textContent = "—";
    gainEl.className = "value";
  }
}

function renderTable(holdings) {
  const emptyMsg = document.getElementById("empty-msg");
  const table = document.getElementById("holdings-table");
  const tbody = document.getElementById("holdings-body");

  if (!holdings.length) {
    emptyMsg.classList.remove("hidden");
    table.classList.add("hidden");
    return;
  }

  emptyMsg.classList.add("hidden");
  table.classList.remove("hidden");
  tbody.innerHTML = "";

  for (const h of holdings) {
    const tr = document.createElement("tr");

    const gainCell = h.gain_loss !== null
      ? `<div class="gain-loss-cell">
           <span class="${h.gain_loss >= 0 ? "positive" : "negative"}">${fmt.format(h.gain_loss)}</span>
           <span class="${h.gain_loss_pct >= 0 ? "positive" : "negative"}">${fmtPct(h.gain_loss_pct)}</span>
         </div>`
      : "—";

    tr.innerHTML = `
      <td class="ticker-cell">${h.ticker}</td>
      <td>${h.shares}</td>
      <td>${h.avg_buy_price !== null ? fmt.format(h.avg_buy_price) : "—"}</td>
      <td>${h.current_price !== null ? fmt.format(h.current_price) : "—"}</td>
      <td>${h.current_value !== null ? fmt.format(h.current_value) : "—"}</td>
      <td>${gainCell}</td>
      <td><button class="remove-btn" data-ticker="${h.ticker}">Remove</button></td>
    `;
    tbody.appendChild(tr);
  }

  tbody.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeHolding(btn.dataset.ticker));
  });
}

async function addHolding(event) {
  event.preventDefault();
  const formError = document.getElementById("form-error");
  formError.classList.add("hidden");

  const ticker = document.getElementById("input-ticker").value.trim().toUpperCase();
  const shares = parseFloat(document.getElementById("input-shares").value);
  const avgBuy = parseFloat(document.getElementById("input-avg-buy").value) || 0;

  if (!ticker) {
    formError.textContent = "Ticker is required.";
    formError.classList.remove("hidden");
    return;
  }
  if (!shares || shares <= 0) {
    formError.textContent = "Shares must be a positive number.";
    formError.classList.remove("hidden");
    return;
  }

  const addBtn = document.getElementById("add-btn");
  addBtn.disabled = true;
  addBtn.textContent = "Adding…";

  try {
    const res = await fetch("/api/holdings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticker, shares, avg_buy_price: avgBuy }),
    });
    const data = await res.json();
    if (!res.ok) {
      formError.textContent = data.error || "Failed to add holding.";
      formError.classList.remove("hidden");
      return;
    }
    document.getElementById("add-form").reset();
    await loadHoldings();
  } catch (e) {
    formError.textContent = "Network error. Please try again.";
    formError.classList.remove("hidden");
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = "Add Holding";
  }
}

async function removeHolding(ticker) {
  clearError();
  try {
    const res = await fetch(`/api/holdings/${encodeURIComponent(ticker)}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      showError(data.error || "Failed to remove holding.");
      return;
    }
    await loadHoldings();
  } catch (e) {
    showError("Network error. Please try again.");
  }
}

document.getElementById("add-form").addEventListener("submit", addHolding);
loadHoldings();
