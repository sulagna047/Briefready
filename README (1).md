# BriefReady

**Vague request in, clear brief out.** Paste a vague client request in English, Hindi or Kannada. BriefReady returns a report that separates what is **Confirmed**, **Unclear** and **Missing**, quotes the client's exact words, and gives five questions written for that request. Nothing is stored. No login is needed.

- Live demo: [ADD: your Vercel link]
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

## Round 2 feedback, and what we changed
We tested the Round 2 version with 5 users. They raised these seven problems, and each one is addressed in this version.

| # | What the 5 users told us | What Round 3 does |
|---|---|---|
| 1 | A user interface for the client as well | A separate **For clients** page: clients describe their project, answer the questions in their own words, and get a clear message to copy or email. Freelancers can send their own questions through a link |
| 2 | Data in a more arranged, tabular form | Results are grouped tables: decision, status, what the client said and the next step, with colour-coded statuses |
| 3 | A report with the important details in a table, so the freelancer understands the data easily | A project report table with a readiness badge and a coverage meter. Copy the report, download it as CSV, or print it as a PDF |
| 4 | No editable form to deal with | The edit mode and the tick-box consent are gone. Paste a request and click Agree and review; change a status or a question with one click |
| 5 | A questionnaire that matches the request, not pre-made questions | Five questions are written for each request and ranked by impact. Code chooses which decisions to ask about, so nothing is invented. Standard questions remain only as a backup |
| 6 | The Gemini implementation was not working | Gemini works end to end with `gemini-3.5-flash-lite`. Reviews take 2 to 4 seconds, with a backup model, clear error messages and a health page at `/api/health` |
| 7 | A loading icon while the app opens | A spinning loading icon appears while the app opens, and loading screens show while a review runs |

Also new in Round 3: Hindi and Kannada support, a faster AI call, a shared rate limit, and a 10-minute cache for repeat requests.

## Run it locally
1. Install Node.js 18 or newer.
2. Run `npm install`
3. Make a copy of `.env.example` named `.env.local`
   - Windows: `copy .env.example .env.local`
   - Mac or Linux: `cp .env.example .env.local`
4. Open `.env.local` and fill it in, with no quotes and no spaces:
   ```
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   Get a free key from [Google AI Studio](https://aistudio.google.com). Never share this file or upload it to GitHub (it is already listed in `.gitignore`).
5. Run `npm run dev` and open http://localhost:3000
6. Open http://localhost:3000/api/health. It shows `"ok":true` when Gemini answers and, if not, why.
7. Optional: `npm run models` lists the models your key can use. It hides names that contain `lite`, so `gemini-3.5-flash-lite` will not appear in that list even though it works.

If you change `.env.local`, stop the server (Ctrl+C) and run `npm run dev` again.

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
- **Model choice:** each Gemini model has its own free daily limit, so the model name is set in `GEMINI_MODEL` and a backup model is tried if the first fails. Any failure is logged to the server console with the model name.

## Testing details
`npm test` runs 26 logic and adversarial checks and two evaluations in Basic mode (AI off). Results are in `tests/RESULTS.md`. With a key, `npm run eval:ai` measures Gemini mode on the same 40 requests.

### Logic and Basic mode
| Test | Result |
|---|---|
| 26 logic and adversarial checks (fake quotes, vague words in three languages, masking, injection text, negation, ranking, report) | 26 of 26 passed |
| Production build | No errors |
| AI path against a stand-in Gemini server (code fences, capital letters, made-up quote, bad question, Hindi) | Behaved as designed |
| Bad input and rate limit with a shared store | 400 on bad input; 21st request refused |
| 30 English requests, AI off | Missing caught 99%, mentioned found 66%, 0 of 3 assumptions marked Confirmed |
| 10 Hindi, Kannada and mixed requests, AI off | Missing caught 100%, mentioned found 90%, 0 of 2 assumptions marked Confirmed |

The high "missing caught" figures in Basic mode appear because the keyword reader finds few mentions, so read them with the next column.

### Live Gemini checks
Seven made-up requests in English, Hindi, Kannada and Hinglish were run through the live app with `gemini-3.5-flash-lite`. Each review took 2 to 4 seconds. Confirmed points carried the client's exact words, vague words were marked Unclear, and the questions were written for each request.

### Testing with users
We tested the Round 2 version with 5 users. They reported seven problems (see the Round 2 feedback table above), and all seven are addressed in this version.

## Roadmap
- More project types and Indian languages.
- Update a brief from the client's answers.
- Optional accounts for agencies to save and share briefs with consent controls.
- Automatic name detection.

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

## Privacy note
Use made-up or anonymised requests only: the free Gemini tier may use what is sent to improve Google products.
