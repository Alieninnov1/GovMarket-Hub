# Unified Data Model

## Core Entities

### Stakeholder
```typescript
interface Stakeholder {
  id: string;
  identity: {
    walletAddress: string;
    ensName?: string;
    githubUsername?: string;
    verifiedCredentials: Credential[];
  };
  profile: {
    name: string;
    bio: string;
    skills: string[];
    interests: string[];
    reputation: number;
    trustScore: number;
  };
  participation: {
    totalVotes: number;
    proposalsSubmitted: number;
    proposalsFunded: number;
    collaborationScore: number;
  };
  preferences: {
    notificationSettings: NotificationSettings;
    privacyLevel: 'public' | 'verified' | 'private';
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Proposal
```typescript
interface Proposal {
  id: string;
  title: string;
  description: string;
  category: 'infrastructure' | 'research' | 'community' | 'education' | 'other';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'funded' | 'completed';
  
  // QV/QF specific
  funding: {
    requestedAmount: number;
    receivedAmount: number;
    fundingGoal: number;
    currency: 'ETH' | 'USDC' | 'DAI';
    deadline: Date;
  };
  
  // Stakeholder relationships
  author: {
    stakeholderId: string;
    reputation: number;
    previousProposals: number;
  };
  supporters: {
    stakeholderId: string;
    voteWeight: number;
    contribution: number;
    confidence: number;
  }[];
  
  // AI assessment
  aiAnalysis: {
    qualityScore: number;
    feasibilityScore: number;
    impactScore: number;
    riskAssessment: RiskAssessment;
    recommendations: string[];
    confidence: number;
  };
  
  // Metadata
  tags: string[];
  attachments: Attachment[];
  externalLinks: ExternalLink[];
  createdAt: Date;
  updatedAt: Date;
  deadline: Date;
}
```

### Resource
```typescript
interface Resource {
  id: string;
  type: 'funding' | 'expertise' | 'infrastructure' | 'data' | 'community';
  title: string;
  description: string;
  value: {
    amount?: number;
    currency?: string;
    estimatedValue: number;
  };
  availability: {
    status: 'available' | 'allocated' | 'exhausted';
    quantity: number;
    validUntil?: Date;
  };
  provider: {
    stakeholderId: string;
    organization?: string;
    reputation: number;
  };
  requirements: {
    eligibility: EligibilityCriteria[];
    applicationProcess: string;
    evaluationCriteria: string[];
  };
  metadata: {
    tags: string[];
    category: string;
    location?: string;
    language: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Market
```typescript
interface Market {
  id: string;
  name: string;
  description: string;
  type: 'qv' | 'qf' | 'hybrid';
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  
  // Configuration
  config: {
    votingMechanism: 'quadratic' | 'linear' | 'weighted';
    fundingMechanism: 'quadratic' | 'matching' | 'auction';
    minVoteWeight: number;
    maxVoteWeight: number;
    totalFunding: number;
    matchingPool: number;
  };
  
  // Participants
  participants: {
    stakeholderId: string;
    voteWeight: number;
    contribution: number;
    participationScore: number;
  }[];
  
  // Proposals
  proposals: string[]; // Proposal IDs
  
  // Results
  results?: {
    totalVotes: number;
    totalFunding: number;
    winningProposals: string[];
    distribution: { proposalId: string; amount: number }[];
  };
  
  // Timeline
  timeline: {
    startDate: Date;
    votingDeadline: Date;
    fundingDeadline: Date;
    completionDate?: Date;
  };
  
  createdAt: Date;
  updatedAt: Date;
}
```

## Relationship Mappings
- Stakeholder 1:N Proposals (author)
- Stakeholder M:N Proposals (supporter/voter)
- Market 1:N Proposals
- Market M:N Stakeholders (participants)
- Resource M:N Proposals (allocated to)
- Stakeholder M:N Resources (provider)
