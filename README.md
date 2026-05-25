# README URL Shortener

```text
User
 │
 ▼
App Shorty  POST /shorten
 │  POST /url  ──── x-api-key: secret ────────────────────────►      App Keeper
 │                                                                     │
 │                                                              saves to MariaDB
 │◄──────────── { code: "abc123", shortUrl: "/r/abc123" } ────────────┘
 │


User clicks short link
 │
 ▼
App Shorty  GET /r/abc123
 │  GET /url/abc123 ── x-api-key: secret ──►  App Keeper
 │                                              │
 │                                           reads from MariaDB
 │◄──── { longUrl: "https://very-long..." } ───┘
 │
302 redirect → original URL
```

## Calls

```bash
curl --request POST \
  --url http://127.0.0.1:3000/shorten \
  --header 'content-type: application/json' \
  --data '{
  "longUrl": "https://duckduckgo.com/"
}'

curl --request GET --url http://127.0.0.1:3000/r/XXXXXXX
```

## Out of scope

Momentan werden die URLs nicht validiert, es wird davon ausgegangen, dass die User gültige URLs eingeben. In einer echten Anwendung sollte hier eine Validierung stattfinden, um ungültige oder potenziell schädliche URLs zu verhindern.
