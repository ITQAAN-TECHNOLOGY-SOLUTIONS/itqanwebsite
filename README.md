# ITQAN Technology Solution (ITS): website, dashboard and API

| Folder | |
|---|---|
| `web/` | Next.js public website and admin dashboard ([README](web/README.md)) |
| `api/` | Express REST API with Prisma and PostgreSQL ([README](api/README.md)) |
| `packages/shared/` | Validation rules and types shared by the API and the website |
| `docs/` | Deployment guide, discovery report and the company profile content |

```bash
npm install            # API and shared package (npm workspaces)
npm run dev:api        # API on http://localhost:4000
cd web && npm install && npm run dev   # website on http://localhost:3000
npm test               # shared and API tests
```

Before deploying, read [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
