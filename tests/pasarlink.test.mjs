import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { planCheapestBasket, CATEGORIES } from "../catalog.js";
import { App } from "../script.js";
import { registerActions } from "../site-actions.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";

test("cheapest plan picks cheapest stall per category and totals correctly", () => {
  const plan = planCheapestBasket(
    [
      { category: "rice", quantity: 2 },
      { category: "eggs", quantity: 1 },
      { category: "cooking oil", quantity: 1 },
      { category: "tempeh", quantity: 2 },
      { category: "spinach", quantity: 1 },
    ],
    100000,
  );
  assert.equal(plan.ok, true);
  // 2*13500 + 26000 + 18000 + 2*6000 + 4000
  assert.equal(plan.totalIdr, 87000);
  assert.equal(plan.withinBudget, true);
  assert.equal(plan.remainingIdr, 13000);
  assert.ok(plan.savingsVsPriciestIdr > 0);
  assert.equal(plan.lines.find((l) => l.category === "rice").stall, "Toko Berkah");
});

test("plan refuses unknown category and over-stock instead of inventing", () => {
  const bad = planCheapestBasket([{ category: "durian", quantity: 1 }]);
  assert.equal(bad.ok, false);
  assert.match(bad.problems[0], /No demo listing/);
  const over = planCheapestBasket([{ category: "spinach", quantity: 50 }]);
  assert.equal(over.ok, false);
  assert.match(over.problems[0], /demo stock/);
});

test("over-budget plan reports shortfall", () => {
  const plan = planCheapestBasket([{ category: "rice", quantity: 2 }], 20000);
  assert.equal(plan.withinBudget, false);
  assert.equal(plan.shortfallIdr, 7000);
});

test("basket flow: add, version guard, demo order clears basket", () => {
  const before = App.page.getState().version;
  const added = App.page.addToBasket("berkah-rice-1kg", 2);
  assert.equal(added.ok, true);
  assert.equal(added.basketTotalIdr, 27000);
  assert.equal(added.version, before + 1);

  const stale = App.page.placeDemoOrder({ customerName: "Floo", expectedVersion: before });
  assert.equal(stale.ok, false);
  assert.match(stale.reason, /changed/);

  const placed = App.page.placeDemoOrder({ customerName: "Floo", expectedVersion: added.version });
  assert.equal(placed.ok, true);
  assert.equal(placed.order.totalIdr, 27000);
  assert.match(placed.order.note, /no payment/);
  assert.equal(App.page.getState().basket.length, 0);
});

test("invalid basket input changes nothing", () => {
  const v = App.page.getState().version;
  assert.equal(App.page.addToBasket("nope", 1).ok, false);
  assert.equal(App.page.setBasketQuantities([{ listingId: "sari-eggs-10", quantity: 99 }]).ok, false);
  assert.equal(App.page.getState().version, v);
});

test("site actions register the five manifest tools with right effects", () => {
  const defs = [];
  registerActions({ register: (d) => defs.push(d) });
  assert.deepEqual(
    defs.map((d) => [d.name, d.effect]),
    [
      ["get_pasarlink_state", "read"],
      ["plan_cheapest_basket", "read"],
      ["add_to_basket", "write"],
      ["set_basket_quantities", "write"],
      ["place_demo_order", "irreversible"],
    ],
  );
});

test("bridge shares only public reads, never the basket or order", () => {
  const defs = [];
  registerBridge({ register: (d) => defs.push(d) });
  assert.deepEqual(defs.map((d) => d.name), ["get_pasarlink_state", "plan_cheapest_basket"]);
  for (const d of defs) {
    assert.equal(d.effect, "read");
    assert.deepEqual(d.callerOrigins, ["*"]);
  }
  const state = defs[0].execute();
  assert.equal(state.basketShared, false);
  assert.ok(state.catalog.length > 0);
});

test("manifest, network and categories agree", async () => {
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url)));
  const network = JSON.parse(await readFile(new URL("../pasarlink.network.json", import.meta.url)));
  assert.equal(manifest.networks[0].name, "pasarlink");
  assert.equal(manifest.networks[0].front_man, "pasarlink_assistant");
  const names = network.tools.map((t) => t.name);
  assert.ok(names.includes("pasarlink_assistant"));
  assert.ok(names.includes("budget_planner"));
  for (const action of manifest.actions.agentTools) {
    assert.ok(names.includes("website_" + action), `toolbox for ${action}`);
  }
  assert.ok(CATEGORIES.includes("rice"));
});
