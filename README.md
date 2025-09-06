# Modern OTT TMDB Demo (Netlify-ready)

This is a minimal demo-web app (React + Vite) that uses The Movie Database (TMDb) API to show a modern OTT-style UI.

**Features**
- Dark, modern OTT-style UI
- Trending (day/week), company cards
- Multi-search (movies / tv / people)
- Actor filmography view
- Hardcoded TMDb API key (for quick demo) — **not secure for production**

## How to deploy to Netlify (one-click)
1. Fork or use this template and push to your GitHub account.
2. In Netlify, choose *New site from Git* → Connect your GitHub repo.
3. Set build command: `npm run build`
4. Publish directory: `dist`
5. Deploy! Netlify will publish a live demo.

## Local dev
```
npm install
npm run dev
```

## Notes
- API key is hardcoded for demo purposes. For production, use a backend proxy or environment variables.
