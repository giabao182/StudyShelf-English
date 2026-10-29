# API contract

This document records the shared FE/BE contract for StudyShelf English. The
examples are fixtures for integration and UI work, not live server responses.

The complete implementation plan, task ownership, and proposed interfaces are
preserved in [the team handbook](TEAM-HANDBOOK.md), especially Part III. Planned
interfaces in the handbook do not imply that those endpoints are implemented.

## Shared HTTP behavior

- The FE base URL is `REACT_APP_API_URL`; local development defaults to
  `http://localhost:3001/api`.
- FE requests use `my-app/src/Services/httpClient.js`. It reads the current
  `access_token` from local storage and sends it as a Bearer token. Feature
  services should import this client instead of creating an Axios instance or
  reading the token independently.
- Failed requests preserve Axios `error.response.status` and expose
  `error.response.data` with a string `error`, a machine-readable `code`, and
  optional `details`. Existing `message` responses are adapted for compatibility.
- Status codes: 400 invalid input, 401 unauthenticated, 403/404 denied or absent,
  409 changed price/stock/idempotency/state, and 422 invalid bundle selection.

Example error:

```json
{
  "code": "OUT_OF_STOCK",
  "error": "Một sách trong lựa chọn vừa hết hàng.",
  "details": [{ "bookId": "BOK001", "available": 0 }]
}
```

## Authentication and catalog

- `POST /login` and `POST /register` keep the existing form field names.
- Successful login returns `{ "token": "...", "isAdmin": false, "name": "..." }`.
  The session loads `GET /profile` to confirm `User_ID` and `isAdmin`; FE maps
  `User_ID` to its internal `id` instead of trusting a login flag.
- `GET /books` remains a JSON array for compatibility. The catalog service
  adapts legacy fields to this BookDTO shape:

```json
[
  {
    "id": "BOK001",
    "title": "Tên sách minh họa",
    "priceVnd": 180000,
    "stock": 5,
    "coverUrl": "/books/example.webp",
    "authors": ["Tác giả"],
    "learning": {
      "levelMin": "A2",
      "levelMax": "B1",
      "goals": ["GENERAL"],
      "skills": ["GRAMMAR", "READING"],
      "topics": ["BASIC_TENSES"],
      "stage": "FOUNDATION",
      "role": "COURSEBOOK",
      "estimatedMinutes": 600,
      "language": "EN",
      "prerequisiteBookIds": []
    }
  }
]
```

Prices are integer VND in FE DTOs. Metadata can be absent for sellable legacy
books; such books are not assumed eligible for recommendations.

## Cart

- `GET /cart` returns a CartDTO with `items`, `subtotalVnd`, and bundle provenance
  when present.
- `POST /cart` accepts `{ "bookId": "BOK001", "quantity": 1 }`.
- `PATCH /cart/:itemId` accepts an absolute positive integer `quantity`.
- `DELETE /cart/:itemId` removes an item belonging to the authenticated user.

Cart fixture:

```json
{
  "items": [
    {
      "itemId": "cart-item-1",
      "bookId": "BOK001",
      "title": "Tên sách minh họa",
      "priceVnd": 180000,
      "quantity": 1,
      "lineTotalVnd": 180000,
      "sourceBundleId": null
    }
  ],
  "subtotalVnd": 180000
}
```

The server reads current price and stock; clients do not submit either as trusted
values. Successful cart mutations return the updated CartDTO.

## Recommendations

- `POST /recommendations` requires an authenticated user and accepts ProfileDTO.
- `GET /bundles/:bundleId` and bundle mutations are restricted to the bundle owner.
- Bundle item price and summary values are preview data; checkout checks current
  price and stock again.

Recommendation fixture:

```json
{
  "sessionId": "uuid-session",
  "bundleId": "uuid-bundle",
  "rulesVersion": "1",
  "status": "COMPLETE",
  "items": [
    {
      "bookId": "BOK001",
      "quantity": 1,
      "priceVnd": 180000,
      "score": 86,
      "step": 1,
      "reasons": ["Phù hợp giai đoạn nền tảng"]
    }
  ],
  "summary": {
    "bookSubtotalVnd": 180000,
    "budgetVnd": 500000,
    "remainingBudgetVnd": 320000,
    "estimatedMinutes": 600,
    "coveragePercent": 100,
    "coveredSkills": ["GRAMMAR", "READING"],
    "missingSkills": [],
    "prerequisitesValid": true
  },
  "warnings": [],
  "violations": []
}
```

Recommendation status is `COMPLETE`, `PARTIAL`, or `NONE`; an invalid preview may
return `INVALID` with violations and must not be saved. Coverage is tag coverage,
not a probability of exam success or language-level improvement.
