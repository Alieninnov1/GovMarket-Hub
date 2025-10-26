# CSV Schemas

## Stakeholder Data Schema
```csv
stakeholder_id,wallet_address,ens_name,github_username,name,bio,skills,interests,reputation,trust_score,total_votes,proposals_submitted,proposals_funded,collaboration_score,created_at,updated_at
stakeholder_001,0x1234...,alice.eth,alice-dev,Alice Johnson,Blockchain developer,["solidity","react","nodejs"],["defi","governance"],85,92,45,12,8,78,2024-01-15T10:30:00Z,2024-01-20T14:22:00Z
```

## Proposal Data Schema
```csv
proposal_id,title,description,category,status,author_id,requested_amount,received_amount,funding_goal,currency,deadline,quality_score,feasibility_score,impact_score,risk_level,ai_confidence,tags,created_at,updated_at
prop_001,DeFi Protocol Upgrade,Upgrade the protocol to support new features,infrastructure,approved,stakeholder_001,50000,0,50000,USDC,2024-03-15T23:59:59Z,87,92,89,medium,94,"defi,upgrade,protocol",2024-01-15T10:30:00Z,2024-01-20T14:22:00Z
```

## Market Data Schema
```csv
market_id,name,description,type,status,total_funding,matching_pool,participant_count,proposal_count,start_date,voting_deadline,funding_deadline,completion_date,created_at,updated_at
market_001,Q1 2024 Infrastructure Fund,Funding for infrastructure projects,qf,active,1000000,500000,156,23,2024-01-01T00:00:00Z,2024-02-15T23:59:59Z,2024-02-28T23:59:59Z,,2024-01-01T00:00:00Z,2024-01-20T14:22:00Z
```

## Resource Data Schema
```csv
resource_id,type,title,description,amount,currency,estimated_value,status,quantity,provider_id,organization,eligibility_criteria,application_process,evaluation_criteria,tags,category,location,language,created_at,updated_at
resource_001,funding,Grant Pool,General purpose funding pool,100000,USDC,100000,available,1,stakeholder_002,Open Source Foundation,"active_stakeholder,verified_identity","submit_proposal,community_vote","impact,feasibility,innovation","funding,grant,general",global,"en,es,fr",2024-01-15T10:30:00Z,2024-01-20T14:22:00Z
```

## Voting Data Schema
```csv
vote_id,market_id,proposal_id,stakeholder_id,vote_weight,contribution,confidence,reasoning,timestamp,transaction_hash
vote_001,market_001,prop_001,stakeholder_001,0.8,1000,0.85,"Strong technical proposal with clear roadmap",2024-01-20T14:22:00Z,0xabcd1234...
```
