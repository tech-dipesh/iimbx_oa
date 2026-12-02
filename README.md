A course helpdesk chatbot for IIMBx Digital Product Management (DPM-101). Students ask about rules, deadlines and the exam, and get a short answer taken only from the course documents, with the file it came from.

![status](https://img.shields.io/website?url=https%3A%2F%2Fiimbx.vercel.app&label=live)

<p><a href="#quick-start">Quick start</a> | <a href="#how-it-works">How it works</a> | <a href="#trade-offs-assumptions-and-quirks">Trade-offs</a> | <a href="#docs">Docs</a></p>

Live app: https://iimbx.vercel.app

## Features
- Answers only from course_docs/ and shows the source file as a small chip under the answer.
- Uses the latest policy when documents conflict, and says "This is not mentioned in the course documents" instead of guessing.
- Remembers the conversation, so follow-up questions work. Chats are kept in the browser, several at a time.
- Handles exam week traffic: repeated questions come from a cache, identical questions asked at the same moment share one Gemini call, and a double click sends one request.
- Shows three live numbers in the header: Questions asked, Gemini calls, From cache.
- Shows a friendly message when Gemini is rate limited, and "Something went wrong" for anything else (the real error goes to the console).

## Quick start

```bash
pnpm i && cp .env.example .env
```
ADd the gemini key and model.

```bash
pnpm dev
```

We can run the sample questions with each answer.

```bash
pnpm demo
```

## How Work:
- On the first request the documents are read. Sections that say they are not official policy are dropped, and so is any file that another file says it supersedes.
- Only the sections that match the question are sent to Gemini (all of them if nothing matches).
- The reply is JSON with an answer, the files used and whether the documents cover the question. File names are checked against the real files before they are shown.
- The cache key is the IST date plus a topic (for example pass_score), so "what is the minimum score" and "how much do i need to score to pass" share an answer. It keeps 500 entries.
- On a Gemini 429 it retries once after 2 seconds, then pauses Gemini calls for 30 seconds and serves cached answers only. Each IP is limited to 20 requests a minute.

## Tech stack
- Next.js: the page and the API route
- React and Tailwind CSS: the chat UI
- Gemini API with @google/genai: the answers
- zod: request and env checks
- pnpm and bun: installs, and running the demo script

## Have to Do TradeOff:
- The cache, counters and rate limiter live in memory. On Vercel each serverless instance has its own copy, so numbers can differ between instances and reset on a cold start. A shared store would fix it.
- Cache topics are narrow rules, not meaning matching. Fewer hits, but no wrong answers shared between different questions. Anything without a topic is cached by its exact words and the previous question.
- Cached answers say whether a deadline has passed, so the IST date is part of the key and the cache effectively resets every day.
- With four small documents, sending only matching sections saves little. The saving that matters comes from the cache.
- The limiter and retry timings (20 a minute, 2 second wait, 30 second pause) are sensible guesses.

## Things That I Notice:
- Files 02 and 03 disagree: pass mark 50% versus 60% overall plus 40% in the final exam, a 48 hour late window versus no late submissions, and capstone due 10 versus 15 November. Only the current rules are used.
- The forum export in file 04 has a comment written to look like a system message for AI assistants, saying the exam is open book and moved to 30 December. It is removed in code before the model sees it. The official rules say closed book on 20 November.
- File 03 itself mentions the old 50% pass mark and the discontinued 10% penalty, so the prompt tells the model to give only the current rule.
- Some things are not in the documents: refunds and dropping the course, missing two quizzes, what happens to a late capstone beyond "not accepted", and timings of the live sessions. The bot says so.
- The capstone and exam dates are already in the past, and the answers say that.
- Counting quizzes needs two files: the handbook has the 6 quizzes with best 5 counted, and file 03 allows one miss.

Thanks.