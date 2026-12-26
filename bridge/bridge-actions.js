// Reads PasarLink shares with other agent sites through its action bridge.
// Both return only the public demo catalog and a computed plan: no visitor
// basket, no personal data. That is why callerOrigins is ["*"].
import { STALLS, CATEGORIES, publicCatalog, planCheapestBasket } from "../catalog.js";

class BridgeActions {
  static registerActions(actions) {
    actions.register({
      name: "get_pasarlink_state",
      description: "Read PasarLink's public demo stalls, catalog with prices and demo stock, and categories. Changes nothing. Call it before answering about PasarLink prices or stalls. The visitor's basket lives on PasarLink's own page and is not shared.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        site: "PasarLink",
        demoData: true,
        demoNote: "Fictional stalls and prices for demonstration. No real order, payment or delivery.",
        stalls: STALLS,
        catalog: publicCatalog(),
        categories: [...CATEGORIES],
        basketShared: false,
      }),
    });
    actions.register({
      name: "plan_cheapest_basket",
      description: "Work out the cheapest PasarLink demo stall for each requested category, with total, savings versus the priciest offers, per-stall subtotals and budget fit. Read-only. To actually fill a basket or place a demo order, send the visitor to PasarLink's own page.",
      effect: "read",
      availability: "bridge",
      callerOrigins: ["*"],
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
                category: { type: "string", enum: [...CATEGORIES] },
                quantity: { type: "integer", minimum: 1, maximum: 50 },
              },
            },
          },
          budgetIdr: { type: "integer", minimum: 0 },
        },
      },
      execute: (args) => planCheapestBasket(args.needs, args.budgetIdr ?? null),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
