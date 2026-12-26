// PasarLink page logic. The visible buttons and the agent's website_* tools
// call the same App.page methods, so manual and agent use share one rule set.
import {
  STALLS, LISTINGS, CATEGORIES, listingById, stallById,
  publicCatalog, planCheapestBasket, formatIdr,
} from "./catalog.js";

const state = {
  basket: new Map(), // listingId -> quantity
  version: 0,
  lastOrder: null,
  orderCount: 0,
};

function basketLines() {
  return [...state.basket.entries()].map(([id, quantity]) => {
    const l = listingById(id);
    return {
      listingId: id, item: l.item, category: l.category,
      stall: stallById(l.stallId).name, quantity,
      unitPriceIdr: l.priceIdr, lineTotalIdr: l.priceIdr * quantity,
    };
  });
}

function basketTotal() {
  return basketLines().reduce((sum, l) => sum + l.lineTotalIdr, 0);
}

export class App {
  static page = {
    catalogIds() {
      return LISTINGS.map((l) => l.id);
    },

    categories() {
      return [...CATEGORIES];
    },

    getState() {
      return {
        site: "PasarLink",
        demoData: true,
        demoNote: "Fictional stalls and prices for demonstration. No real order, payment or delivery.",
        stalls: STALLS,
        catalog: publicCatalog(),
        categories: [...CATEGORIES],
        basket: basketLines(),
        basketTotalIdr: basketTotal(),
        version: state.version,
        lastOrder: state.lastOrder,
        cannotDo: [
          "take payment", "deliver goods", "reserve stock",
          "track a real order", "give discounts or coupons",
        ],
      };
    },

    planBasket(needs, budgetIdr = null) {
      return planCheapestBasket(needs, budgetIdr);
    },

    addToBasket(listingId, quantity = 1) {
      const listing = listingById(listingId);
      if (!listing) return { ok: false, reason: `Unknown listing "${listingId}". Read the catalog first.` };
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return { ok: false, reason: "Quantity must be a whole number from 1 to 50." };
      }
      const next = (state.basket.get(listingId) || 0) + quantity;
      if (next > listing.stock) {
        return { ok: false, reason: `Demo stock for ${listing.item} at ${stallById(listing.stallId).name} is ${listing.stock}; the basket would hold ${next}.` };
      }
      state.basket.set(listingId, next);
      state.version += 1;
      App.render();
      return { ok: true, added: { listingId, quantity }, basket: basketLines(), basketTotalIdr: basketTotal(), version: state.version };
    },

    setBasketQuantities(items) {
      if (!Array.isArray(items) || items.length === 0) {
        return { ok: false, reason: "Give at least one {listingId, quantity}; quantity 0 removes it." };
      }
      // Validate everything before changing anything.
      for (const item of items) {
        const listing = listingById(item?.listingId);
        if (!listing) return { ok: false, reason: `Unknown listing "${item?.listingId}".` };
        if (!Number.isInteger(item.quantity) || item.quantity < 0 || item.quantity > 50) {
          return { ok: false, reason: `Quantity for ${listing.item} must be a whole number from 0 to 50.` };
        }
        if (item.quantity > listing.stock) {
          return { ok: false, reason: `Demo stock for ${listing.item} is ${listing.stock}.` };
        }
      }
      for (const item of items) {
        if (item.quantity === 0) state.basket.delete(item.listingId);
        else state.basket.set(item.listingId, item.quantity);
      }
      state.version += 1;
      App.render();
      return { ok: true, basket: basketLines(), basketTotalIdr: basketTotal(), version: state.version };
    },

    addPlanToBasket(plan) {
      if (!plan?.ok || !Array.isArray(plan.lines)) {
        return { ok: false, reason: "That plan has problems; fix the shopping list first." };
      }
      return App.page.setBasketQuantities(
        plan.lines.map((l) => ({ listingId: l.listingId, quantity: l.quantity })),
      );
    },

    checkDemoOrder(args = {}) {
      const name = String(args.customerName || "").trim();
      if (!name) return { ok: false, reason: "A name for the demo order is required." };
      if (state.basket.size === 0) return { ok: false, reason: "The basket is empty. Add something first." };
      if (args.expectedVersion !== state.version) {
        return { ok: false, reason: `The basket changed since it was read (version ${state.version}, not ${args.expectedVersion}). Read the state again and confirm the new total.` };
      }
      return {
        ok: true, customerName: name, lines: basketLines(),
        totalIdr: basketTotal(), version: state.version,
      };
    },

    placeDemoOrder(args = {}) {
      const check = App.page.checkDemoOrder(args);
      if (!check.ok) return check;
      state.orderCount += 1;
      state.lastOrder = {
        demoOrderId: `DEMO-${state.orderCount}`,
        customerName: check.customerName,
        lines: check.lines,
        totalIdr: check.totalIdr,
        note: "Demo only: no payment collected, nothing reserved or delivered.",
      };
      state.basket.clear();
      state.version += 1;
      App.render();
      return { ok: true, order: state.lastOrder, version: state.version };
    },
  };

  static render() {
    if (typeof document === "undefined") return;
    const basketEl = document.querySelector("#basket-lines");
    if (!basketEl) return;
    const lines = basketLines();
    basketEl.innerHTML = lines.length
      ? lines.map((l) => `<li>${l.item} (${l.stall}) x${l.quantity} — ${formatIdr(l.lineTotalIdr)}
          <button type="button" data-remove="${l.listingId}">Remove</button></li>`).join("")
      : "<li>Basket is empty.</li>";
    document.querySelector("#basket-total").textContent =
      lines.length ? `Total ${formatIdr(basketTotal())}` : "";
    basketEl.querySelectorAll("[data-remove]").forEach((b) => {
      b.addEventListener("click", () => App.page.setBasketQuantities([{ listingId: b.dataset.remove, quantity: 0 }]));
    });
    const last = document.querySelector("#last-order");
    if (last) {
      last.textContent = state.lastOrder
        ? `Last demo order ${state.lastOrder.demoOrderId} for ${state.lastOrder.customerName}: ${formatIdr(state.lastOrder.totalIdr)}. ${state.lastOrder.note}`
        : "";
    }
  }

  static initPage() {
    const stallsEl = document.querySelector("#stalls");
    stallsEl.innerHTML = STALLS.map((stall) => {
      const rows = LISTINGS.filter((l) => l.stallId === stall.id).map((l) => `
        <li data-search="${(l.item + " " + l.category + " " + stall.name).toLowerCase()}">
          <span><strong>${l.item}</strong> · ${l.unit} · demo stock ${l.stock}</span>
          <span>${formatIdr(l.priceIdr)} <button type="button" data-add="${l.id}">Add</button></span>
        </li>`).join("");
      return `<article class="stall"><h3>${stall.name}</h3>
        <p>${stall.area} · ${stall.hours} · ${stall.note}</p><ul>${rows}</ul></article>`;
    }).join("");
    stallsEl.querySelectorAll("[data-add]").forEach((b) => {
      b.addEventListener("click", () => {
        const result = App.page.addToBasket(b.dataset.add, 1);
        document.querySelector("#page-status").textContent = result.ok
          ? `Added. Basket total ${formatIdr(result.basketTotalIdr)}.`
          : result.reason;
      });
    });

    const search = document.querySelector("#search");
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      stallsEl.querySelectorAll("li[data-search]").forEach((li) => {
        li.style.display = !q || li.dataset.search.includes(q) ? "" : "none";
      });
    });

    let currentPlan = null;
    document.querySelector("#plan-button").addEventListener("click", () => {
      const budget = Number(document.querySelector("#budget").value) || null;
      currentPlan = App.page.planBasket(
        [
          { category: "rice", quantity: 2 }, { category: "eggs", quantity: 1 },
          { category: "cooking oil", quantity: 1 }, { category: "tempeh", quantity: 2 },
          { category: "spinach", quantity: 1 },
        ],
        budget,
      );
      const out = document.querySelector("#plan-result");
      out.innerHTML = currentPlan.lines.map((l) =>
        `<li>${l.item} x${l.quantity} at ${l.stall} (${l.area}) — ${formatIdr(l.lineTotalIdr)}</li>`).join("")
        + `<li><strong>Total ${formatIdr(currentPlan.totalIdr)}</strong> across ${currentPlan.stallsToVisit} stalls; `
        + `saves ${formatIdr(currentPlan.savingsVsPriciestIdr)} vs the priciest offers`
        + (budget ? (currentPlan.withinBudget
          ? `; within your ${formatIdr(budget)} budget, ${formatIdr(currentPlan.remainingIdr)} left.`
          : `; over your ${formatIdr(budget)} budget by ${formatIdr(currentPlan.shortfallIdr)}.`) : ".")
        + "</li>";
      document.querySelector("#plan-add").disabled = !currentPlan.ok;
    });
    document.querySelector("#plan-add").addEventListener("click", () => {
      const result = App.page.addPlanToBasket(currentPlan);
      document.querySelector("#page-status").textContent = result.ok
        ? `Plan added to basket. Total ${formatIdr(result.basketTotalIdr)}.`
        : result.reason;
    });

    document.querySelector("#order-button").addEventListener("click", () => {
      const name = document.querySelector("#order-name").value.trim();
      const check = App.page.checkDemoOrder({ customerName: name, expectedVersion: state.version });
      const status = document.querySelector("#page-status");
      if (!check.ok) { status.textContent = check.reason; return; }
      const summary = check.lines.map((l) => `${l.item} x${l.quantity}`).join(", ");
      if (!window.confirm(`Place demo order for ${name}? ${summary}. Total ${formatIdr(check.totalIdr)}. No payment will be collected.`)) {
        status.textContent = "Demo order cancelled. Nothing happened.";
        return;
      }
      const result = App.page.placeDemoOrder({ customerName: name, expectedVersion: check.version });
      status.textContent = result.ok
        ? `Demo order ${result.order.demoOrderId} confirmed. ${result.order.note}`
        : result.reason;
    });

    App.render();
  }
}

if (typeof document !== "undefined" && document.querySelector("#stalls")) {
  App.initPage();
}
