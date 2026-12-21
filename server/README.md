# ÇSK Public API

Çukurambar Spor Kulübü'nün herkese açık kurumsal bilgilerini sunan salt okunur API ve MCP sunucusu. Veritabanı, gizli anahtar veya üye verisi yoktur. Telefon, ücret ve federasyon kodu içermez.

| Uç nokta | İçerik |
| --- | --- |
| `GET /health` | Sağlık kontrolü |
| `GET /api/club` | Kulüp kimliği, bağlantılar, projeler |
| `GET /api/programs` | Programlar ve yayımlanmış saatler |
| `GET /api/locations` | Kiralık veya ortak tesisler |
| `POST /mcp` | MCP Streamable HTTP (stateless) |

Bilgiler `data.json` dosyasındadır. Kulüp bilgisi değişince dosyayı ve `reviewed` tarihini güncelleyin.

## Yerel çalıştırma

```bash
npm ci
npm test
npm start
```

## Render

Yeni bir Web Service oluşturun. Mevcut servislere dokunmayın. Root Directory boş bırakılırsa kökteki `package.json` aynı servisi başlatır.

- Dal: `render-deploy`
- Root Directory: `server`
- Build Command: `npm ci`
- Start Command: `npm start`
- Health Check Path: `/health`
- Plan: Free

Ücretsiz servis boşta kalınca uyur; ilk istek yavaş yanıtlanabilir. MCP istemcisine `https://<servis-adresi>/mcp` adresini verin.

## Public research API v1.1 (2026-12-21)

Existing endpoints and existing five MCP tools stay compatible. No new service, database, API key, paid model, or member access is required.

| Endpoint | Purpose |
| --- | --- |
| GET /api/v1 | Discovery and version |
| GET /api/v1/benchmarks | Three DataCite-verified aggregate datasets, methods, limitations |
| GET /api/v1/benchmark/backstroke-splits | One dataset (also accepts the DOI as URL-encoded ID) |
| GET /api/v1/baraj | Competitions, source PDFs, counts and publication status |
| GET /api/v1/baraj?competition=ugl27&year=2027&course=25&gender=male&stroke=freestyle&distance=50&birthYear=2017 | Official participation time; optional timeSeconds compares the measured time |
| GET /api/v1/institutions?city=Ankara&category=masters | Three CSK facilities only, not a city-wide directory |
| GET /api/v1/institutions/oran | Specific location |
| GET /api/v1/lessons?program=masters | Program match, no live availability claim |
| GET /api/v1/protocols | Draft measurement protocol, forecast intentionally unavailable |
| POST /api/v1/calculate/fina | JSON: course, gender, stroke, distance, timeSeconds, optional YYYY-MM-DD date |
| POST /api/v1/calculate/pace | JSON: distance, timeSeconds |
| POST /api/v1/calculate/age | JSON: year, birthYear |

MCP tools: list_benchmarks, get_benchmark, list_baraj_competitions, calculate_baraj, get_institution, find_lesson, calculate_fina, calculate_pace, calculate_age_category, list_protocols. All are read-only, use bounded inputs, and return sources. TYF numbers are participation thresholds extracted from five official PDFs (four numerical tables and one festival with no published time threshold), 942 populated cells. Null cells must stay null. AQUA base times come from the official 2026 SCM/LCM PDF, with separate validity windows. Expired or missing reference returns no points rather than an invented value.

The public research catalog contains only aggregated published data, no athlete codes or raw measurements. DataCite identity and licensing verification does not establish scientific validation or replication. The service does not collect names, phone numbers, payment information, or athlete histories. A 600 request/minute process-wide throttle protects the new API/MCP routes without storing requester identifiers. No additional hosting is required; the service remains on its existing free plan.

## Public discovery v1.2
- GET /openapi.json — OpenAPI 3.1 description (REST only; MCP uses Streamable HTTP).
- GET /llms.txt — concise human and machine-readable source index; AI citation is not guaranteed.
- GET /api/v1/research.jsonld — Schema.org Dataset data, with DOI identifiers and source articles.
- GET /api/v1/citations.csl.json — CSL-JSON references generated from the same verified catalog.

No new dependencies, services, credentials, or member data.
