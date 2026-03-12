# Credit Underwriting Platform - Frontend

Next.js frontend for the Credit Underwriting Platform with Material-UI.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react)
![Material UI](https://img.shields.io/badge/Material--UI-0081CB?style=for-the-badge&logo=mui)

## Features

- Multi-step entity onboarding form with validation
- Drag-and-drop document upload interface
- Interactive charts (bar charts, pie charts)
- Report preview with SWOT analysis
- PDF report download

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: Material-UI (MUI)
- **Charts**: Recharts
- **API Client**: Axios
- **Styling**: TailwindCSS

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Start development server
npm run dev
```

The app will be available at: http://localhost:3000

## Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

When deploying to production, set:
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api/v1
```

## Pages

| Path | Description |
|------|-------------|
| `/` | Home page with navigation |
| `/onboard` | Entity onboarding form |
| `/upload` | Document upload interface |
| `/report` | Report preview with charts |

## Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js pages
│   │   ├── layout.tsx   # Root layout
│   │   ├── page.tsx     # Home page
│   │   ├── onboard/     # Onboarding page
│   │   ├── upload/      # Upload page
│   │   └── report/      # Report page
│   └── lib/
│       └── api.ts       # API client
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Or connect GitHub repo to Vercel for auto-deploy
```

### Netlify

```bash
# Build for production
cd frontend
npm run build

# Deploy the .next folder to Netlify
# Or connect GitHub repo to Netlify
```

### Docker

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

## Connecting to Backend

1. Deploy backend to Railway/Render/Heroku
2. Get the backend URL (e.g., `https://your-backend.railway.app`)
3. Set the environment variable in frontend:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api/v1
   ```

## License

MIT License - see LICENSE file
