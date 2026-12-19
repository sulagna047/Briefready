# BriefReady

**Vague request in, clear brief out.** Paste a vague client request in English, Hindi or Kannada. BriefReady returns a report that separates what is **Confirmed**, **Unclear** and **Missing**, quotes the client's exact words, and gives five questions written for that request. Nothing is stored. No login is needed.

- Live demo: _add your Vercel link here_
- Final product PDF: [docs/BriefReady_Final_Product.pdf](docs/BriefReady_Final_Product.pdf)

## Try it in 30 seconds
1. Open the link and click an example (English, Hindi or Kannada).
2. Click **Agree and review**.
3. Read the report table, click any status to change it, then copy, download or print the report.
4. Open **For clients** in the top menu to see the client side.

## Feature list
| Area | What it does |
|---|---|
| Input | Up to 5,000 characters in English, Hindi, Kannada or a mix. Three examples, a hide-names box, and a preview of exactly what is sent to the AI |
| Privacy | Emails, phone numbers (including Devanagari and Kannada digits), links and listed names are replaced by tokens before the AI call. Consent is given by clicking Agree and review. Nothing is stored |
| Review | 13 project decisions marked Confirmed, Unclear or Missing, with the client's exact words highlighted in the original. Vague words in English, Hindi, Kannada and Hinglish are forced to Unclear. Unverifiable AI points are removed and reported |
| Report | Grouped table, readiness badge (Ready to quote, Almost ready, Not ready), coverage meter. Copy the report, download CSV, or print as PDF |
| Questions | Five questions written for the request, ranked by impact, each with a note on why it matters. Goal question first when no goal is stated. Each can be edited |
| Corrections | Click a status to change it; the questions update |
| Client page | Clients describe their project, answer the questions in their own words, and get a clear message to copy or email. Freelancers can send their own questions through a link |
| Reliability | Basic mode with a stated reason, a backup model, repeat requests answered instantly, input limits, a shared rate limit, `/api/health`, loading screens |

## The three improvements
1. **Fork Questions:** five questions ranked by how much each answer changes the work. The AI words them for the request; code chooses which decisions to ask about.
2. **Goal check:** the goal is checked first. If none is stated, "What should the website achieve?" is asked first. A card on the results page shows the result.
3. **Privacy masking:** contact details and chosen names are hidden before the AI call. A preview and a card showing what was hidden make it visible.

## What changed since Round 2, and why
| Change | Why |
|---|---|
| Questions written for each request, standard questions as backup | Standard questions were not always relevant. Code still decides which decisions are asked |
| Hindi and Kannada added | Planned for this round; clients often write in these languages |
| Client page added | The planned sender-side helper |
| Tables, report, CSV and print | Easier to scan and share than text boxes |
| Editing simplified, consent by button | First-time users found the edit mode and a disabled button confusing |
| Faster AI call, shared rate limit | Reviews were slow; in-memory limits are not shared between servers |

## Run it locally
1. Install Node.js 18 or newer.
2. Run `npm install`
3. Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY` and `GEMINI_MODEL`
4. Run `npm run models` to list the model names your key can use
5. Run `npm run dev` and open http://localhost:3000

Open `/api/health` on your site to see whether Gemini answers and, if not, why.

## Shared rate limit (optional, recommended on Vercel)
Vercel runs your API on several servers, so a counter kept in one server's memory is not shared and resets often. To share it, in Vercel open **Storage**, create an **Upstash Redis** database, and connect it to the project. The variables are added automatically; redeploy. Without it the app still works with a per-server limit.

## Architecture
```
Browser (Next.js) -> /api/review -> Gemini API
                        |               |
              rate limit + mask     JSON points + questions
                        v               v
              verify (Zod + quote + vague-word checks)
                        v
          checklist gaps -> ranking -> report and questions
```
- `lib/core.ts`: checklist, masking, quote verification, rule-based reader, ranking, report
- `lib/review.ts`: the pipeline, Gemini call, backup model, cache
- `lib/ratelimit.ts`: shared rate limit
- `app/page.tsx`, `app/client/page.tsx`: the interface

## Technical decisions
- **The AI proposes, code decides.** Confirmed means the quote exists in the request and has no vague word.
- **Gaps come from a fixed 13-decision checklist,** so the AI cannot invent requirements.
- **AI-written questions are validated:** they must be real questions about a real decision, with no links.
- **The key stays on the server. No database.**
- **Speed:** thinking is switched off, replies are length-limited, and repeat requests are cached for 10 minutes.

## Testing details
`npm test` runs 26 logic and adversarial checks and two evaluations. Results are in `tests/RESULTS.md`. With a key, `npm run eval:ai` measures Gemini mode and writes `tests/RESULTS-ai.md`.

| Test | Result |
|---|---|
| 26 logic and adversarial checks (fake quotes, vague words in three languages, masking, injection text, negation, ranking, report) | 26 of 26 passed |
| Production build | No errors |
| AI path against a stand-in Gemini server (code fences, capital letters, made-up quote, bad question, Hindi) | Behaved as designed |
| Bad input and rate limit with a shared store | 400 on bad input; 21st request refused |
| 30 English requests, AI off | Missing caught 99%, mentioned found 66%, 0 of 3 assumptions marked Confirmed |
| 10 Hindi, Kannada and mixed requests, AI off | Missing caught 100%, mentioned found 90%, 0 of 2 assumptions marked Confirmed |

The high "missing caught" figures appear because the keyword reader finds few mentions, so read them with the next column. Gemini-mode numbers need a live key.

## Known limitations
Website projects only, one request at a time. Basic mode finds fewer points than the AI. Hindi and Kannada word lists need review by more native speakers. Gemini-mode accuracy is not yet measured on the full sets. Without Redis the rate limit is per server. No accounts: briefs are not saved, by design.

## Roadmap
- **Next:** measure Gemini mode on all 40 requests; test with 5 first-time users; update a brief from the client's answers.
- **Later:** more project types and Indian languages; optional accounts for agencies to save and share briefs with consent controls; automatic name detection.

## Tools, services and starter code
Next.js 14, React 18, TypeScript and Tailwind CSS (standard `create-next-app` layout), Zod, tsx for tests, Gemini API, Vercel, GitHub. Any other assistance used is stated in the submission form.

## Team contributions
| Member | Contribution |
|---|---|
| Sulagna Thakur | Backend lead |
| Ritesh Kumar | Backend |
| Ruchika Fatehpuria | Design and frontend lead |
| Aditya Sharma | Design and frontend |
| Rishav Narayan | ML and evaluation lead |
| Gargi Mohan | ML; research lead |

Use made-up or anonymised requests only: the free Gemini tier may use what is sent to improve Google products.
