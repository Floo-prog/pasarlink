# Devpost submission draft — PasarLink (do not submit until gates in PLAN.md are done)

Deadline: 2027-01-11 23:00 WIB. Account: COMMOT 1 (commotaja1),
commotaja1@gmail.com. Register: Join Hackathon at
https://cognizant-agenticweb.devpost.com/ (live-browser parent step).

## Project name
PasarLink — compare neighbourhood stalls, plan the cheapest basket

## Tagline
An open agentic website that helps shoppers cover a list at the lowest total
across small stalls — and lets other agents ask it too.

## Description (English, paste-ready)

In Indonesian neighbourhoods, the same rice, eggs and cooking oil cost
different amounts at micro-stalls a few doors apart. Comparing by hand is slow,
so shoppers overpay or give up. PasarLink agentifies that comparison.

PasarLink is a static open agentic website. Its agent network is published as
data (`pasarlink.network.json` + `agent-manifest.json`) and runs in the
visitor's browser with the visitor's own LLM key (BYOK, default router hosted
Otari). A front agent, `pasarlink_assistant`, delegates budgeting to a
specialist `budget_planner` agent. Both are grounded: facts come only from
tool results, and the fictional demo data is labelled as such.

The agents act on the page through the same functions its buttons call, exposed
as five website actions: read state, plan the cheapest basket, add to basket,
set basket quantities, and place a demo order. The cheapest-basket planner is
deterministic code, not model arithmetic: it picks the cheapest stall per
category and returns the total, savings versus the priciest offers, per-stall
subtotals and budget fit — or refuses unknown items and over-stock quantities
instead of inventing availability. The demo order is irreversible-class: the
browser shows items and total, the visitor confirms, and a basket-version
guard refuses stale confirmations. No payment, reservation or delivery.

The site also works with no AI at all: search, basket, staples planner and
demo order are manual. And it is callable by other agent sites: the action
bridge shares two public reads (catalog and cheapest-basket planning) with any
caller, while a visitor's basket is never shared. A recipe site, a budgeting
agent or a community board could ask PasarLink "what is the cheapest way to
cover this list?" and get a grounded answer.

Built with the official agentify-website skill and browser runtime from
cognizant-ai-labs/agentic-web (runtime copied unchanged, Apache-2.0). The
network is authored in HOCON and compiled with the official build script;
`build_network.mjs --check` and `check_partner.mjs` pass, and 8 Node tests
cover the optimiser, basket flow, version guard and bridge sharing rules.

Demo stalls, prices and stock are fictional. The reusable contribution is the
pattern: any stall, market or cooperative can publish the same files with real
data and become discoverable and callable by agents, with no server and no
inference bill for the host.

## Fields to fill at submit time
- Public site URL: <hosted URL — gate 1 in PLAN.md>
- Video: <public YouTube URL, <2 min, Floo explaining — gate 4>
- Screenshots: hosted site planner result, basket, assistant (gate 3)
- Otari: not used, unless a key is used in the smoke test — then add the Otari
  account email + one problem/feedback sentence as the overview page asks.
