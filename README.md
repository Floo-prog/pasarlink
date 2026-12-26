# PasarLink — an open agentic website for neighbourhood micro-stalls

PasarLink turns a small static website for Indonesian neighbourhood stalls
(warung) into an **open agentic website**: the agent network is published as
data, runs in the visitor's browser with the visitor's own LLM key, acts on the
page through the same functions its buttons call, and can be called by other
agent sites.

Built for the Cognizant **Open Agentic Web Challenge** on Devpost
(deadline 2027-01-11 16:00 UTC / 23:00 WIB). Demo stalls, prices and stock are
fictional and labelled as demo data everywhere. No real order, payment or
delivery.

## What it does

- **Compare stalls.** Four demo stalls list overlapping staples at different
  prices (rice, eggs, cooking oil, sugar, coffee, chilli, spinach, tempeh...).
- **Plan the cheapest basket.** Give a shopping list and a budget; PasarLink
  picks the cheapest stall per item, totals it, shows savings versus the
  priciest offers, per-stall subtotals and budget fit. Deterministic code, not
  model arithmetic — the agent calls it as a tool and reports its result.
- **Act on the page.** The assistant can fill the visible basket (one item or a
  whole plan) and place a demo order. The demo order is irreversible-class:
  the browser shows items and total and the visitor confirms first; a basket
  version guard refuses stale confirmations.
- **Work without AI.** Search, add-to-basket, the staples planner and demo
  order all work manually with no key.
- **Be called by other agents.** The bridge shares two public reads
  (`get_pasarlink_state`, `plan_cheapest_basket`) with any agent site. A
  visitor's basket and orders are never shared.

## Agent network

Two agents, authored in `pasarlink.hocon`, compiled to
`pasarlink.network.json`:

- `pasarlink_assistant` (front agent) — talks to the visitor, reads state,
  adds items, sets basket quantities, places the demo order.
- `budget_planner` (specialist) — owns cheapest-basket planning and returns
  listing IDs the front agent can put straight into the basket.

Both are grounded: facts only from tool results, fictional demo data stated
plainly, and a clear cannot-do list (payment incl. QRIS, delivery, stock
reservation, tracking, discounts).

## Files

| File | What |
| --- | --- |
| `index.html`, `styles.css` | The site, with the assistant section mounted |
| `catalog.js` | Demo stalls/listings + cheapest-basket optimiser (pure, shared by page and bridge) |
| `script.js` | Page logic; `App.page` methods the buttons and agent tools share |
| `site-actions.js` | Registers the five `website_*` actions |
| `site.js` | Boots the runtime, greeting, demo-order confirmation dialog |
| `pasarlink.hocon` | Agent network source of truth |
| `pasarlink.network.json` | Generated network (do not edit by hand) |
| `agent-manifest.json`, `links.json` | Public bundle metadata |
| `agent-mcp.json`, `.well-known/` | Generated discovery files |
| `bridge/` | Action bridge other agent sites load; shares the two public reads |
| `runtime/` | Browser runtime copied unchanged from cognizant-ai-labs/agentic-web (Apache-2.0) |
| `tests/pasarlink.test.mjs` | Node tests |
| `demo/` | Silent captioned demo video, scenes, narration script |
| `VERIFICATION.md`, `PLAN.md`, `SUBMIT.md` | Rules verification, status/gates, Devpost draft |

## Run and test

```sh
# serve with CORS headers on the public files (official skill server)
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --port 8080

# rebuild / check the network
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs pasarlink.hocon --manifest agent-manifest.json --check

# tests
node --test "tests/*.test.mjs"
```

`<agentic-web>` is a clone of https://github.com/cognizant-ai-labs/agentic-web.
Node 22+ required for the tooling; the site itself is plain HTML/CSS/JS.

## Hosting

Any static HTTPS host. The public JSON files need
`Access-Control-Allow-Origin: *` so other agent sites can fetch them; verify
on the deployed URL. Keep the site up through judging (2027-01-18 PT).

## Licences

PasarLink code: MIT (see `LICENSE`). `runtime/` is from
cognizant-ai-labs/agentic-web under Apache-2.0 (see `runtime/LICENSE.txt`).
