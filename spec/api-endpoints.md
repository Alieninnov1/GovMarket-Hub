# API Endpoints

## Core Governance Market API

### Stakeholder Management
```
GET    /api/stakeholders                    # List stakeholders
GET    /api/stakeholders/:id                # Get stakeholder details
POST   /api/stakeholders                    # Create/register stakeholder
PUT    /api/stakeholders/:id                # Update stakeholder profile
DELETE /api/stakeholders/:id                # Deactivate stakeholder

GET    /api/stakeholders/:id/reputation     # Get reputation score
GET    /api/stakeholders/:id/participation  # Get participation history
```

### Proposal Management
```
GET    /api/proposals                       # List proposals (with filters)
GET    /api/proposals/:id                   # Get proposal details
POST   /api/proposals                       # Create proposal
PUT    /api/proposals/:id                   # Update proposal
DELETE /api/proposals/:id                   # Delete proposal

POST   /api/proposals/:id/vote              # Vote on proposal
POST   /api/proposals/:id/support           # Support proposal
GET    /api/proposals/:id/analytics         # Get proposal analytics
```

### Market Operations
```
GET    /api/markets                         # List markets
GET    /api/markets/:id                     # Get market details
POST   /api/markets                         # Create market
PUT    /api/markets/:id                     # Update market
DELETE /api/markets/:id                     # Cancel market

POST   /api/markets/:id/join                # Join market
POST   /api/markets/:id/vote                # Submit votes
GET    /api/markets/:id/results             # Get market results
POST   /api/markets/:id/execute             # Execute funding
```

### Resource Management
```
GET    /api/resources                       # List available resources
GET    /api/resources/:id                   # Get resource details
POST   /api/resources                       # Create resource offering
PUT    /api/resources/:id                   # Update resource
DELETE /api/resources/:id                   # Remove resource

POST   /api/resources/:id/allocate          # Allocate resource to proposal
GET    /api/resources/:id/allocations       # Get allocation history
```

## QV/QF Engine Endpoints
```
POST   /api/qv/calculate                    # Calculate QV weights
POST   /api/qf/distribute                   # Calculate QF distribution
GET    /api/qv/analytics/:marketId          # Get QV analytics
GET    /api/qf/analytics/:marketId          # Get QF analytics
```

## AI/ML Endpoints
```
POST   /api/ai/analyze-proposal             # Analyze proposal quality
POST   /api/ai/match-stakeholders           # Match stakeholders to proposals
POST   /api/ai/generate-recommendations     # Generate AI recommendations
GET    /api/ai/explain-decision/:id         # Explain AI decision
```
