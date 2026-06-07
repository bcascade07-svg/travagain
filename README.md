# TravAgain 🧭

**Travel like you've been there before.**

One place to **plan**, **live**, and **remember** every trip — built on the insider
knowledge of people who've actually been there. This is a working prototype of the
idea sketched in the founder's Annecy notes.

## How to open it

It's just a website that runs on your own computer — no installing anything.

1. Open the `travagain` folder.
2. **Double-click `index.html`.** It opens in your web browser. That's it.

> If photos or the AI key ever feel "stuck," that's because everything is saved in
> *this one browser* on *this one computer* (nothing goes to the cloud). Use the same
> browser each time.

## What it does

- **Home** — the pitch and your top-matched destinations.
- **Plan** — build a traveler profile (how *you* like to travel), then get matched to
  destinations, including off-the-beaten-path ones like Lake Annecy.
- **Concierge** — chat for been-there advice ("where should I eat in Annecy?",
  "I love hiking and food, where should I go?"). Works offline using built-in
  knowledge; goes fully live if you add a Claude API key (see below).
- **Itinerary** — auto-built day-by-day plan with map/Waze links and parking tips,
  plus a "I've got a free 2 hours — what now?" real-time helper.
- **Remember** — upload trip photos, rate your stops, and generate a shareable
  coffee-table album. Earn points as you contribute (the "credits" idea from the notes).

## Make the concierge fully live (optional)

1. Get a key at **console.anthropic.com**.
2. In the app, click **⚙️ → paste your key → Save**.

Now the concierge answers about *anywhere in the world*, still grounded in the real
traveler tips baked into the app. It defaults to Claude Sonnet 4.6 (fast); you can
switch to Opus 4.8 for the most capable answers.

The key is stored only in your browser. Calling the AI directly from the browser is
fine for a personal prototype — a real shipped product would route requests through a
small server so the key stays secret.

## What's real vs. what's "demo"

- **Real:** the full flow, profile matching, the seeded Annecy/Costa Rica/Antigua/etc.
  knowledge, photo upload, reviews, points, live AI.
- **Stubbed (clearly labeled):** actual hotel/excursion *booking* and PDF/print export.
  Those are the revenue pieces — they'd plug in next.

## Files

| file | what it is |
|------|------------|
| `index.html` | the page shell |
| `styles.css` | the look |
| `data.js` | the seeded traveler knowledge (edit this to add destinations) |
| `app.js` | all the app logic |

## Want to add a destination?

Open `data.js` and copy one of the blocks in `DESTINATIONS` (Lisbon is a short, clean
example). Change the names, tips, and activities. Save, reopen `index.html`. Done.
