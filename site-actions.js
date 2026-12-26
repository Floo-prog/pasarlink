// Registers PasarLink's operations with the agent runtime. Only the names in
// agent-manifest.json actions.agentTools become model tools (website_<name>).
// Each action wraps the same App.page method the visible buttons call.
import { App } from "./script.js";
import { CATEGORIES } from "./catalog.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getStateAction());
    actions.register(SiteActions.planAction());
    actions.register(SiteActions.addAction());
    actions.register(SiteActions.setQuantitiesAction());
    actions.register(SiteActions.placeDemoOrderAction());
  }

  static getStateAction() {
    return {
      name: "get_pasarlink_state",
      description: "Read PasarLink's demo stalls, catalog with prices and demo stock, categories, current basket, basket total, basket version and last demo order. Call it before answering about prices, stalls or the basket, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static planAction() {
    return {
      name: "plan_cheapest_basket",
      description: "Work out the cheapest stall for each requested category and the total, savings versus the priciest offers, per-stall subtotals and whether it fits a budget. Read-only: it does not change the basket. Call it when the visitor gives a shopping list or a budget, then offer to add the plan with website_set_basket_quantities using each line's listingId.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["needs"],
        properties: {
          needs: {
            type: "array", minItems: 1, maxItems: 12,
            items: {
              type: "object", additionalProperties: false,
              required: ["category", "quantity"],
              properties: {
                category: { type: "string", enum: [...CATEGORIES], description: "Category from website_get_pasarlink_state." },
                quantity: { type: "integer", minimum: 1, maximum: 50 },
              },
            },
          },
          budgetIdr: { type: "integer", minimum: 0, description: "Optional budget in rupiah." },
        },
      },
      execute: (args) => App.page.planBasket(args.needs, args.budgetIdr ?? null),
    };
  }

  static addAction() {
    return {
      name: "add_to_basket",
      description: "Add a quantity of one listing, by listingId from website_get_pasarlink_state or a plan line, to the visible basket, keeping existing items. Only when the visitor asks. Returns the updated basket and version, or ok false with a reason. Does not place an order.",
      effect: "write",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["listingId", "quantity"],
        properties: {
          listingId: { type: "string", enum: App.page.catalogIds() },
          quantity: { type: "integer", minimum: 1, maximum: 50 },
        },
      },
      execute: (args) => App.page.addToBasket(args.listingId, args.quantity),
    };
  }

  static setQuantitiesAction() {
    return {
      name: "set_basket_quantities",
      description: "Set exact basket quantities for one or more listings (quantity 0 removes). Use it to put a whole cheapest-basket plan into the basket in one call, with each plan line's listingId and quantity. Only when the visitor asks. Returns the updated basket and version, or ok false with a reason and nothing changed.",
      effect: "write",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["items"],
        properties: {
          items: {
            type: "array", minItems: 1, maxItems: 24,
            items: {
              type: "object", additionalProperties: false,
              required: ["listingId", "quantity"],
              properties: {
                listingId: { type: "string", enum: App.page.catalogIds() },
                quantity: { type: "integer", minimum: 0, maximum: 50 },
              },
            },
          },
        },
      },
      execute: (args) => App.page.setBasketQuantities(args.items),
    };
  }

  static placeDemoOrderAction() {
    return {
      name: "place_demo_order",
      description: "Place the demo order for the current basket under the visitor's name. No payment, reservation or delivery. First ask for the name if missing. In the turn you call it, first call website_get_pasarlink_state and use its current version as expectedVersion. The browser asks the visitor to confirm before it runs. Returns the demo receipt, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["customerName", "expectedVersion"],
        properties: {
          customerName: { type: "string", minLength: 1, maxLength: 80 },
          expectedVersion: { type: "integer", minimum: 0 },
        },
      },
      execute: (args) => App.page.placeDemoOrder(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
