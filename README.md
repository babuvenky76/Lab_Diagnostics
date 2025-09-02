# diagnostic-lab-patient-portal

Repository scaffolded to match `Documents/Requirement_1.0.txt`.

Top-level folders:
- `backend/` - Express API, models, services, tests
- `frontend/` - Next.js PWA
- `docs/` - Requirements and API contracts
- `infra/` - Docker/compose/infra helpers
- `config/` - Environment configs
- `analytics/` - Metabase/docker placeholders
- `scripts/` - Backup and utility scripts

## Getting Started

### Environment Setup

1. Clone the repository
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Update the `.env` file with your configuration:
   - Set `BACKEND_PORT` (default: 4000)
   - Set `FRONTEND_PORT` (default: 3000)
   - Configure MongoDB connection string
   - Update JWT secret
   - Configure email settings
   - Set up Twilio credentials (if using SMS/WhatsApp)
   - Configure Stripe keys (if using payments)
   - Set LIMS API URL

### Quick Start (Backend)

1. Install dependencies:
   ```bash
   cd backend
   npm ci
   ```
2. Run tests:
   ```bash
   npm test
   ```
3. Start the server:
   ```bash
   npm start
   ```

### Quick Start (Frontend)

1. Install dependencies:
   ```bash
   cd frontend
   npm ci
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

See `docs/requirements.md` for full requirements.
