# Plan / status — PasarLink for Cognizant Open Agentic Web

Deadline: 2027-01-11 23:00 WIB. Floo approved "Gas semua!!!" 2026-12-26 21:28 WIB.
Free only; no deposit/fee/KTP/face scan/X post.

## Done locally (2026-12-26)
- Rebuilt PasarLink with the official agentify-website tooling from
  cognizant-ai-labs/agentic-web (commit 3655714, 2026-12-25): unchanged
  `runtime/`, network authored in `pasarlink.hocon`, generated
  `pasarlink.network.json`, `agent-manifest.json`, `links.json`,
  `agent-mcp.json`, `.well-known/` discovery, `bridge/` action bridge.
- Two agents: `pasarlink_assistant` (front) delegates to `budget_planner`.
- Five website actions, same functions as the page buttons:
  `get_pasarlink_state` (read), `plan_cheapest_basket` (read, cheapest-stall
  optimiser with budget fit + savings), `add_to_basket` (write),
  `set_basket_quantities` (write), `place_demo_order` (irreversible,
  confirmation dialog + basket-version guard).
- Bridge shares only the two public reads with any caller origin (`*`);
  basket and demo order are never shared.
- Manual no-AI mode works: search, add, cheapest-staples planner, demo order.
- Checks run:
  - `build_network.mjs pasarlink.hocon --manifest agent-manifest.json` OK.
  - Same with `--check` OK (files up to date, no errors/warnings reported).
  - `node --test "tests/*.test.mjs"` — 8/8 pass.
  - Local serve via official `serve_site.mjs` on 127.0.0.1:8091: index 200,
    network JSON served with `Access-Control-Allow-Origin: *`.
  - `check_partner.mjs http://127.0.0.1:8091/pasarlink` — OK, callable from
    other sites.
- Demo assets: `demo/pasarlink-demo-silent.mp4` (72 s, captioned, no voice),
  scene PNGs, `demo/SCRIPT.md` with timed English narration for Floo's voice.
- Local git repo initialised and committed (see README). No push: no GitHub
  auth is stored on this machine (`gh auth status`: not logged in).

## Not done — remaining gates, in order
1. **Public hosting (live-browser / account step for parent).** Push this folder
   to a public repo under GitHub Floo-prog and enable GitHub Pages (free), or
   another free static host. Verify logged-out: site loads, and
   `agent-manifest.json` + `pasarlink.network.json` load with CORS. GitHub
   Pages serves `Access-Control-Allow-Origin: *` on static files — verify on
   the real URL, do not assume. Keep the site up through judging
   (to 2027-01-18 PT / 2027-01-19 morning WIB).
2. **Live chat smoke test.** With a visitor key (Otari credits are optional;
   any BYOK provider the runtime supports), ask the sample queries on the
   hosted page. No key was used locally, so model behaviour is untested.
3. **Real screenshots** of the hosted site in a browser (planner result,
   basket, assistant). `demo/preview-frame.png` is a rendered title frame,
   not a website screenshot — do not submit it as one.
4. **Demo video with Floo's own voice** (<2 min, public YouTube). Record
   narration from `demo/SCRIPT.md` over browser footage of the hosted site
   (preferred) or over the silent captioned cut, upload public to YouTube.
   Rules accept YouTube only. If Google verification blocks upload, that is a
   Floo-account gate — do not ask Floo for codes in chat.
5. **Devpost register + submit (live-browser parent step).** Account COMMOT 1
   (commotaja1), email commotaja1@gmail.com: Join Hackathon, then submit with
   the draft text in SUBMIT.md, hosted URL, YouTube link, screenshots.
   Submit well before 2027-01-11 23:00 WIB; edits allowed until deadline.
6. **Only if winner:** affidavit + identity verification + possible W-8BEN +
   bank details within 10 business days (Rules §8). Surface to Floo then;
   KTP/face-scan demand is not in the rules text checked.

## Risks / honest limits
- Demo stalls/prices are fictional and labelled as such; impact story is the
  reusable pattern (any stall network can publish the same files), not live data.
- Stage One is pass/fail conformance; official build/check + partner check pass
  locally, but final conformance is the judges' call.
- Field is large and prizes are top-3 only; treat as a low-probability entry.
