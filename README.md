# GovMarket Hub API

A comprehensive API for decentralized governance markets, featuring Quadratic Voting (QV), Quadratic Funding (QF), and AI-driven collaboration tools.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+ (optional, for caching)

### Installation

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd GovXAI
npm install
```

2. **Set up environment variables:**
```bash
cp env.example .env
# Edit .env with your database credentials
```

3. **Set up the database:**
```bash
# Create PostgreSQL database
createdb govmarket_hub

# Run the schema
psql -d govmarket_hub -f src/scripts/schema.sql
```

4. **Seed the database:**
```bash
npm run seed
```

5. **Start the development server:**
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Core Endpoints

#### Stakeholders
- `GET /api/stakeholders` - List all stakeholders
- `GET /api/stakeholders/:id` - Get stakeholder details
- `POST /api/stakeholders` - Create new stakeholder
- `PUT /api/stakeholders/:id` - Update stakeholder
- `DELETE /api/stakeholders/:id` - Delete stakeholder

#### Proposals
- `GET /api/proposals` - List proposals with filters
- `GET /api/proposals/:id` - Get proposal details
- `POST /api/proposals` - Create new proposal
- `PUT /api/proposals/:id` - Update proposal
- `POST /api/proposals/:id/vote` - Vote on proposal
- `GET /api/proposals/:id/analytics` - Get proposal analytics

#### Markets
- `GET /api/markets` - List markets
- `GET /api/markets/:id` - Get market details
- `POST /api/markets` - Create new market
- `POST /api/markets/:id/join` - Join market
- `POST /api/markets/:id/vote` - Submit votes
- `GET /api/markets/:id/results` - Get market results
- `POST /api/markets/:id/execute` - Execute funding

### QV/QF Engine
- `POST /api/qv/calculate` - Calculate QV weights
- `POST /api/qf/distribute` - Calculate QF distribution

### AI/ML Services
- `POST /api/ai/analyze-proposal` - Analyze proposal quality
- `POST /api/ai/match-stakeholders` - Match stakeholders to proposals
- `POST /api/ai/generate-recommendations` - Generate AI recommendations
- `GET /api/ai/explain-decision/:id` - Explain AI decision

## 🧪 Testing the API

### Run the Demo
```bash
npm run demo
```

This will run a comprehensive demo that:
1. Creates a stakeholder
2. Creates a proposal with AI analysis
3. Creates a market
4. Joins the market
5. Votes on the proposal
6. Calculates market results
7. Shows analytics

### Manual Testing

1. **Health Check:**
```bash
curl http://localhost:3000/health
```

2. **Create a Stakeholder:**
```bash
curl -X POST http://localhost:3000/api/stakeholders \
  -H "Content-Type: application/json" \
  -d '{
    "identity": {
      "walletAddress": "0x1234...",
      "ensName": "alice.eth"
    },
    "profile": {
      "name": "Alice Johnson",
      "bio": "Blockchain developer",
      "skills": ["solidity", "react"],
      "interests": ["defi", "governance"],
      "reputation": 85,
      "trustScore": 92
    },
    "participation": {
      "totalVotes": 0,
      "proposalsSubmitted": 0,
      "proposalsFunded": 0,
      "collaborationScore": 0
    },
    "preferences": {
      "notificationSettings": {
        "email": true,
        "push": true,
        "sms": false,
        "frequency": "daily"
      },
      "privacyLevel": "public",
      "language": "en"
    }
  }'
```

## 🏗️ Architecture

### Tech Stack
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with JSONB for flexible schemas
- **Caching:** Redis (optional)
- **AI/ML:** Mock services (ready for integration)

### Key Features
- **Quadratic Voting & Funding:** Fair distribution mechanisms
- **AI Analysis:** Proposal quality assessment and stakeholder matching
- **Flexible Data Model:** JSONB for extensible schemas
- **RESTful API:** Clean, consistent endpoints
- **Type Safety:** Full TypeScript implementation

## 📊 Data Models

### Stakeholder
- Identity (wallet, ENS, GitHub)
- Profile (skills, interests, reputation)
- Participation metrics
- Preferences

### Proposal
- Basic info (title, description, category)
- Funding details (amount, currency, deadline)
- Author and supporters
- AI analysis results
- Attachments and external links

### Market
- Configuration (QV/QF settings)
- Participants and proposals
- Timeline and results
- Funding distribution

## 🔧 Development

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run seed` - Seed database with sample data
- `npm run demo` - Run API demo

### Project Structure
```
src/
├── models/          # Database models
├── routes/          # API routes
├── services/        # Business logic (QV/QF, AI)
├── scripts/         # Database scripts and demos
├── types/           # TypeScript type definitions
└── index.ts         # Main server file
```

## 🚀 Deployment

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/govmarket_hub
REDIS_URL=redis://localhost:6379

# Server
PORT=3000
NODE_ENV=production

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# External APIs
GITCOIN_API_KEY=your-key
CATALYST_API_KEY=your-key
GITHUB_TOKEN=your-token
```

### Production Build
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For questions or issues:
- Create an issue on GitHub
- Check the API documentation
- Run the demo script for examples

---

**Built with ❤️ for decentralized governance**
