// Core Type Definitions for GovMarket Hub

export interface Stakeholder {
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

export interface Proposal {
  id: string;
  title: string;
  description: string;
  category: 'infrastructure' | 'research' | 'community' | 'education' | 'other';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'funded' | 'completed';
  
  funding: {
    requestedAmount: number;
    receivedAmount: number;
    fundingGoal: number;
    currency: 'ETH' | 'USDC' | 'DAI';
    deadline: Date;
  };
  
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
  
  aiAnalysis: {
    qualityScore: number;
    feasibilityScore: number;
    impactScore: number;
    riskAssessment: RiskAssessment;
    recommendations: string[];
    confidence: number;
  };
  
  tags: string[];
  attachments: Attachment[];
  externalLinks: ExternalLink[];
  createdAt: Date;
  updatedAt: Date;
  deadline: Date;
}

export interface Resource {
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

export interface Market {
  id: string;
  name: string;
  description: string;
  type: 'qv' | 'qf' | 'hybrid';
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  
  config: {
    votingMechanism: 'quadratic' | 'linear' | 'weighted';
    fundingMechanism: 'quadratic' | 'matching' | 'auction';
    minVoteWeight: number;
    maxVoteWeight: number;
    totalFunding: number;
    matchingPool: number;
  };
  
  participants: {
    stakeholderId: string;
    voteWeight: number;
    contribution: number;
    participationScore: number;
  }[];
  
  proposals: string[];
  
  results?: {
    totalVotes: number;
    totalFunding: number;
    winningProposals: string[];
    distribution: { proposalId: string; amount: number }[];
  };
  
  timeline: {
    startDate: Date;
    votingDeadline: Date;
    fundingDeadline: Date;
    completionDate?: Date;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Vote {
  id: string;
  marketId: string;
  proposalId: string;
  stakeholderId: string;
  voteWeight: number;
  contribution: number;
  confidence: number;
  reasoning: string;
  timestamp: Date;
  transactionHash?: string;
}

export interface CreditBalance {
  type: string;
  balance: number;
  currency: string;
  lastUpdated: Date;
}

export interface CreditExchange {
  fromCredit: string;
  toResource: string;
  amount: number;
  timestamp: Date;
}

// Supporting Types
export interface Credential {
  id: string;
  type: string;
  issuer: string;
  issuedAt: Date;
  expiresAt?: Date;
  verified: boolean;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  frequency: 'immediate' | 'daily' | 'weekly';
}

export interface RiskAssessment {
  level: 'low' | 'medium' | 'high';
  factors: string[];
  mitigation: string[];
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface ExternalLink {
  id: string;
  url: string;
  title: string;
  type: 'github' | 'website' | 'documentation' | 'other';
}

export interface EligibilityCriteria {
  type: string;
  value: any;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains';
}

// AI/ML Types
export interface ProposalAnalysis {
  qualityScore: number;
  feasibilityScore: number;
  impactScore: number;
  riskAssessment: RiskAssessment;
  recommendations: string[];
  confidence: number;
  explanation: string;
}

export interface StakeholderMatch {
  stakeholderId: string;
  matchScore: number;
  reasons: string[];
  potentialContribution: string;
  collaborationHistory: CollaborationHistory;
}

export interface CollaborationHistory {
  interactions: number;
  successfulCollaborations: number;
  averageRating: number;
  lastInteraction: Date;
}

export interface Recommendation {
  type: 'collaboration' | 'funding' | 'expertise' | 'timeline';
  priority: 'high' | 'medium' | 'low';
  description: string;
  actionItems: string[];
  expectedOutcome: string;
  confidence: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Database Types
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
}
