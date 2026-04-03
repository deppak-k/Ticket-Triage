# TriageAI — Support Ticket Classifier

A full-stack MERN application that analyzes support tickets using local NLP heuristics — no external AI APIs.

---

## Stack

| Layer    | Tech                            |
|----------|---------------------------------|
| Frontend | React 18 + Vite + CSS Modules   |
| Backend  | Node.js + Express               |
| Database | MongoDB + Mongoose              |
| NLP      | Local keyword engine (no APIs)  |
| Infra    | Docker Compose + Nginx          |

---

## Quick Start

```bash
git clone <repo>
cd ticket-triage
docker-compose up --build
```

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:5173       |
| Backend   | http://localhost:8000       |
| API docs  | http://localhost:8000/health|

---

## API

### `POST /tickets/analyze`
```json
{ "message": "My production server is down and I am losing revenue" }
```
Returns:
```json
{
  "_id": "...",
  "category": "Technical",
  "priority": "P0",
  "isUrgent": true,
  "confidence": 0.72,
  "keywords": ["down"],
  "signals": ["production", "down", "losing"],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### `GET /tickets?limit=50`
Returns array of tickets, latest first.

---

## Running Tests

```bash
cd backend
npm install
npm test
```

22 unit tests covering: `findMatches`, `classifyCategory`, `assignPriority`, and the full `analyze` pipeline.

---

## Architecture

```
ticket-triage/
├── backend/
│   ├── config/rules.json       # Config-driven keyword rules
│   ├── src/
│   │   ├── services/analyzer.js    # NLP engine
│   │   ├── services/ticketService.js
│   │   ├── controllers/ticketController.js
│   │   ├── models/Ticket.js
│   │   ├── routes/tickets.js
│   │   ├── app.js
│   │   └── index.js
│   └── tests/analyzer.test.js
└── frontend/
    └── src/
        ├── api/tickets.js
        ├── components/
        │   ├── SubmitForm
        │   ├── ResultPanel
        │   └── TicketTable
        └── App.jsx
```

### Separation of Concerns
- **Controller** — HTTP request/response, input validation
- **Service** — business logic, DB persistence
- **Analyzer** — pure NLP logic, no I/O (easily testable)

---

## NLP / Classification Logic

### Category Classification
Each category has a keyword list with a weight multiplier. The analyzer:
1. Tokenizes input to lowercase
2. Tests each keyword with a word-boundary regex
3. Scores each category as `matches × weight`
4. Returns the highest-scoring category + a confidence ratio

Confidence = `category_score / total_score`, clamped to [0.30, 0.99].

### Priority Assignment
Four tiers of signal keywords (P0–P3) are checked. The highest matching severity wins. Urgency keywords independently bump priority to at least P1.

### Urgency Detection
Separate keyword list checked independently. Sets `isUrgent: true` and feeds into priority escalation.

---

## Custom Rule: Security Escalation 🔒

**Rule**: Any ticket matching a Security keyword (hack, breach, unauthorized, phishing, vulnerability, etc.) is:
- **Immediately classified as Security** — regardless of scores in other categories (e.g. a billing ticket with "hacked" becomes Security)
- **Priority: at least P1** — even with no other urgency signals
- **Priority: P0** — if any urgency keyword is also present

**Rationale**: Security incidents require immediate human attention. A user whose account was hacked also mentioning a "payment" shouldn't be routed to billing. The 2× weight alone isn't sufficient — a definitive override is safer and more predictable in a triage system.

**Demo**: Submit `"My account was hacked and someone made a payment"` → observe Security + P0.

---

## Design Decisions & Trade-offs

### Data Model
Mongoose with a flat schema — keywords and signals stored as string arrays. No normalization needed at this scale; the schema maps directly to what the API returns and what the UI renders. A `createdAt` index supports efficient "latest first" queries.

### Config-Driven Rules
`config/rules.json` externalizes all keyword lists. Adding a new category, changing weights, or extending urgency terms requires no code change — only a config edit and restart. This makes the system easy to tune without engineering involvement.

### Confidence Score
Computed as a proportion of the winning category's score to the total across all categories. A ticket matching many billing terms confidently scores near 0.99; a single weak match on an otherwise ambiguous ticket scores near 0.30. This gives a meaningful signal without overcomplicating the math.

### Why no stemming or TF-IDF?
The assignment explicitly prohibits external AI APIs, and bringing in a full NLP library (natural, compromise) would add significant complexity for marginal gain on a small, curated keyword set. Word-boundary regex matching handles plurals, capitalization, and embedded words correctly for this use case.

### Limitations
- **No machine learning**: Novel phrasing not covered by keywords will fall through to "Other"
- **English only**: No multilingual support
- **No context window**: Each ticket is analyzed in isolation; no thread awareness
- **Static confidence**: Based purely on keyword density, not semantic distance

### What I'd improve with more time
1. **Stemming/lemmatization** — match "crashing" → "crash", "payments" → "payment"
2. **Weighted phrase proximity** — co-occurring related terms boost confidence
3. **User feedback loop** — let agents correct classification, retrain keyword weights
4. **Pagination** on the ticket list
5. **Auth** — multi-tenant support with per-org rules
6. **Real-time updates** — WebSocket push when new tickets arrive instead of optimistic prepend
