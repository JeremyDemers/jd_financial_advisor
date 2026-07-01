# Web application

The jd frontend is a Next.js Pages Router application with Clerk authentication. It communicates with the FastAPI Lambda through CloudFront and presents portfolio management, analysis reports, charts, and retirement projections.

## Development

Create `frontend/.env.local` with the required Clerk and API values, then run:

```bash
npm install
npm run dev
```

The application is available at [http://localhost:3000](http://localhost:3000).

## Validation

```bash
npm run lint
npm run build
```

Production builds are exported as static assets and deployed to S3 behind CloudFront by `scripts/deploy.py`.
