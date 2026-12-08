# GRK — grk.fm

Website van GRK, de stadsradio van Genk.

- `frontend/` — React SPA (CRA + craco, Tailwind, shadcn/ui)
- `backend/` — FastAPI + MongoDB: share-pagina's met Open Graph-tags en de "Gedraaid"-historiek (28 dagen)
- `deploy/` — nginx-snippet voor share-links en security headers

Alle inhoud (nieuws, programmaschema, now playing, livevideo) komt uit de Clara-API op `clr.koodh.com`.

## Lokaal draaien

```bash
# backend
cd backend
cp .env.example .env    # vul MONGO_URL en DB_NAME in
pip install -r requirements.txt
uvicorn server:app --port 8001

# frontend
cd frontend
yarn install
yarn start              # dev
yarn build              # productie + prerender van artikelpagina's
```

## Omgevingsvariabelen

Backend: zie `backend/.env.example`.

Frontend (bij build):
- `REACT_APP_BACKEND_URL` — basis-URL van de backend (leeg = zelfde domein)
- `REACT_APP_ENABLE_TRACK_RELAY` — `true` alleen als de backend `clr.koodh.com` niet zelf kan bereiken (vereist ook `ENABLE_BROWSER_RELAY=true` in de backend)
