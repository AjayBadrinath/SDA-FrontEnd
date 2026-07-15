# SDA Blog API

## Local setup

1. Copy `.env.example` to `.env`.
2. Set a long private `BLOG_ADMIN_KEY`.
3. Run `npm ci` and then `npm start`.

The API runs at `http://localhost:3001`. The frontend uses this address automatically during local development. The owner publishing page is at `/SDA-FrontEnd/blog-admin`.

## Production configuration

Set `BLOG_ADMIN_KEY` in the backend host environment. Set `VITE_BLOG_API_URL` in the frontend host environment to the backend origin, for example `https://your-backend.example.com`.

Posts are stored in `data/blogs.json`, which is suitable for local development or a persistent Node host. Vercel's serverless filesystem is not persistent; use a managed database or blob store before relying on publishing in a Vercel production deployment.
