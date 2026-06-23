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

## Docker Compose

Alle drei Services lassen sich gemeinsam starten:

```bash
docker compose up --build
```

Zum Stoppen reicht:

```bash
docker compose down
```

Dabei werden folgende Services orchestriert:

- `db` auf Port `3306`
- `keeper` auf Port `3001`
- `shorty` auf Port `3000`

## GitLab CI

Die Pipeline in `.gitlab-ci.yml` besteht aus zwei Stages:

- `test` mit je einem Job fuer `keeper` und `shorty`
- `publish` mit je einem Docker-Build-und-Push-Job fuer `keeper` und `shorty`

Die Test-Jobs fuehren pro Service folgende Schritte aus:

- `npm ci`
- `npm run lint`
- `npm test`
- `npm run build`

Die Publish-Jobs laufen auf dem Default-Branch und pushen die Images in die GitLab Container Registry.
Fuer das Bauen der Images verwendet die Pipeline Docker-in-Docker. Buildah oder Kaniko waeren moegliche Alternativen.

## Out of scope

Momentan werden die URLs nicht validiert, es wird davon ausgegangen, dass die User gültige URLs eingeben. In einer echten Anwendung sollte hier eine Validierung stattfinden, um ungültige oder potenziell schädliche URLs zu verhindern.
