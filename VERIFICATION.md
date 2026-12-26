# Verification — Cognizant Open Agentic Web Challenge

Checked 2026-12-26 (Asia/Jakarta) against official sources only.

## Sources
- Devpost page: https://cognizant-agenticweb.devpost.com/
- Official Rules: https://cognizant-agenticweb.devpost.com/rules
- Spec repo named in the rules: https://github.com/cognizant-ai-labs/agentic-web
  (cloned 2026-12-26, commit 3655714f0182f834c561b78ba012a9c604b569c1, 2026-12-25)

## Verified facts
- Deadline: submission period ends Monday 2027-01-11 08:00 Pacific Time
  (Rules §1); Devpost page states 2027-01-11 16:00 UTC.
  16:00 UTC = 23:00 WIB (Asia/Jakarta) on 2027-01-11. The initial claim
  "11 Jan 2027 23:00 WIB" is correct.
- Judging 2027-01-11 10:00 PT to 2027-01-18 17:00 PT; winners on or around
  2027-01-19 08:00 PT (Rules §1). Project must stay available free of charge
  for testing until the Judging Period ends (Rules §4, Testing).
- No purchase or payment necessary to enter or win (Rules, header).
- Prizes (Rules §8): 1st $5,000 + $1,500 Otari credits + swag + social
  promotion; 2nd $3,000 + $750; 3rd $2,000 + $500; Employee prize $250 Otari
  credits only. One prize per submission.
- Eligibility (Rules §3): individuals at least the age of majority where they
  reside; teams; organisations. NOT open to residents of Brazil, Quebec,
  Russia, Crimea, Cuba, Iran, North Korea, comprehensively OFAC-sanctioned
  places, or anywhere US/local law prohibits participation or receiving a
  prize. Indonesia is not named as excluded. Floo is 19 per task brief, which
  satisfies an 18+ age-of-majority reading; the rules do not state a numeric
  age for Indonesia, so personal eligibility confirmation remains Floo's.
- What to build (Rules §4): a working open agentic website with standard open
  web technologies conforming to the open agentic web specification in the
  spec repo; publicly accessible; runs consistently in a current browser;
  functions as depicted in video/description; new or significantly updated
  after 2026-11-11.
- What to submit (Rules §4): public site URL containing a publicly accessible
  conforming `.json` agent-network file, a `runtime` file that runs the network
  in the browser, an interface for users/agents, an optional LLM/key config
  interface, and the network should interact with the website and optionally
  other agentic websites / be callable by them; a text description; a demo
  video; one or more screenshots. Optional: shared community tools/services.
- Video (Rules §4): under 2 minutes; footage of the project running in a web
  browser; "should include the Entrant explaining the Project"; must be
  uploaded to and publicly visible on YouTube with the link on the submission
  form; no third-party trademarks/copyrighted music without permission.
  The Devpost overview page phrases narration more strictly: "must include the
  Entrant explaining the Project (not AI generated)". Safest compliant route:
  Floo's own recorded voice. No other video platform is accepted in the rules
  text checked — YouTube public only.
- Language: all submission materials in English, or with English translation
  (Rules §4).
- Source repo: the rules' submission list does not require a public source
  repository; it requires the public site URL with the files above. (A forum
  question raised this; no organiser answer was verified, so this is a reading
  of the rules text, not an organiser ruling.) Publishing source is still the
  practical hosting route via GitHub Pages.
- Otari: optional in the rules ("Optionally create an Otari account", §4).
  If used, the overview page asks for the Otari account email plus a short
  problem/feedback note. Not using Otari needs neither.
- Judging (Rules §6): Stage One pass/fail conformance; Stage Two equally
  weighted Technological Implementation, Design, Potential Impact, Quality of
  the Idea.
- Payout/KYC (Rules §8): prize award is subject to verification of identity,
  qualifications and role; winner affidavit and required forms must be
  returned within 10 business days; monetary prize mailed or sent
  electronically to a bank account after completed forms; delivered within 60
  days of completed forms. Winners bear fees/taxes; non-US residents may be
  required to provide form W-8BEN. The rules text checked does not mention
  KTP upload or face scanning. Whether Devpost/sponsor identity verification
  in practice asks for government ID: Insufficient data / I cannot verify
  this information.
- Registration (Rules §4): click "Join Hackathon", free Devpost account.
  Submission constitutes agreement to the Official Rules as a contract.

## Not verified
- Whether PasarLink is already registered/entered on Devpost: no live-browser
  check was done in this task. Status here: NOT claimed registered or submitted.
- Live LLM chat run: no API key was used; the agent chat is untested against a
  real model. Page, planner, actions, bridge and conformance checks are tested
  locally (see PLAN.md).
- Public hosting: none yet. The site is a local static bundle.
