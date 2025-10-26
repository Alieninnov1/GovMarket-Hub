import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { Stakeholder, Proposal, Market, Resource } from '../types';

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'govmarket_hub',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

// Seed data
const seedStakeholders: Omit<Stakeholder, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    identity: {
      walletAddress: '0x1234567890123456789012345678901234567890',
      ensName: 'alice.eth',
      githubUsername: 'alice-dev',
      verifiedCredentials: [
        {
          id: 'cred-1',
          type: 'github',
          issuer: 'GitHub',
          issuedAt: new Date('2023-01-15'),
          verified: true
        }
      ]
    },
    profile: {
      name: 'Alice Johnson',
      bio: 'Blockchain developer with 5+ years experience in DeFi and governance protocols',
      skills: ['solidity', 'react', 'nodejs', 'typescript', 'web3'],
      interests: ['defi', 'governance', 'public-goods', 'sustainability'],
      reputation: 85,
      trustScore: 92
    },
    participation: {
      totalVotes: 45,
      proposalsSubmitted: 12,
      proposalsFunded: 8,
      collaborationScore: 78
    },
    preferences: {
      notificationSettings: {
        email: true,
        push: true,
        sms: false,
        frequency: 'daily'
      },
      privacyLevel: 'verified',
      language: 'en'
    }
  },
  {
    identity: {
      walletAddress: '0x2345678901234567890123456789012345678901',
      ensName: 'bob.eth',
      githubUsername: 'bob-researcher',
      verifiedCredentials: [
        {
          id: 'cred-2',
          type: 'academic',
          issuer: 'MIT',
          issuedAt: new Date('2022-06-01'),
          verified: true
        }
      ]
    },
    profile: {
      name: 'Bob Smith',
      bio: 'Research scientist specializing in cryptographic protocols and consensus mechanisms',
      skills: ['cryptography', 'consensus', 'research', 'python', 'mathematics'],
      interests: ['research', 'cryptography', 'consensus', 'privacy'],
      reputation: 92,
      trustScore: 95
    },
    participation: {
      totalVotes: 67,
      proposalsSubmitted: 8,
      proposalsFunded: 6,
      collaborationScore: 89
    },
    preferences: {
      notificationSettings: {
        email: true,
        push: false,
        sms: false,
        frequency: 'weekly'
      },
      privacyLevel: 'verified',
      language: 'en'
    }
  },
  {
    identity: {
      walletAddress: '0x3456789012345678901234567890123456789012',
      ensName: 'carol.eth',
      githubUsername: 'carol-community',
      verifiedCredentials: [
        {
          id: 'cred-3',
          type: 'community',
          issuer: 'Gitcoin',
          issuedAt: new Date('2023-03-10'),
          verified: true
        }
      ]
    },
    profile: {
      name: 'Carol Davis',
      bio: 'Community manager and public goods advocate with expertise in DAO governance',
      skills: ['community-management', 'dao-governance', 'marketing', 'communication'],
      interests: ['community', 'governance', 'public-goods', 'education'],
      reputation: 78,
      trustScore: 85
    },
    participation: {
      totalVotes: 34,
      proposalsSubmitted: 15,
      proposalsFunded: 10,
      collaborationScore: 82
    },
    preferences: {
      notificationSettings: {
        email: true,
        push: true,
        sms: true,
        frequency: 'immediate'
      },
      privacyLevel: 'public',
      language: 'en'
    }
  }
];

const seedProposals: Omit<Proposal, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'DeFi Protocol Security Audit',
    description: 'Comprehensive security audit of our DeFi protocol including smart contract review, penetration testing, and formal verification. This audit will cover all critical functions including token swaps, liquidity provision, and governance mechanisms.',
    category: 'infrastructure',
    status: 'submitted',
    funding: {
      requestedAmount: 50000,
      receivedAmount: 0,
      fundingGoal: 50000,
      currency: 'USDC',
      deadline: new Date('2024-03-15')
    },
    author: {
      stakeholderId: 'stakeholder-1',
      reputation: 85,
      previousProposals: 12
    },
    supporters: [],
    aiAnalysis: {
      qualityScore: 87,
      feasibilityScore: 92,
      impactScore: 89,
      riskAssessment: {
        level: 'medium',
        factors: ['High funding amount', 'Complex technical requirements'],
        mitigation: ['Phased approach', 'Regular progress reports']
      },
      recommendations: [
        'Consider breaking down into smaller milestones',
        'Include detailed timeline and deliverables',
        'Add more technical specifications'
      ],
      confidence: 0.94
    },
    tags: ['defi', 'security', 'audit', 'smart-contracts'],
    attachments: [],
    externalLinks: [
      {
        id: 'link-1',
        url: 'https://github.com/example/protocol',
        title: 'Protocol Repository',
        type: 'github'
      }
    ],
    deadline: new Date('2024-03-15')
  },
  {
    title: 'Community Education Program',
    description: 'Develop and implement a comprehensive education program for community members on governance participation, proposal writing, and technical concepts. This will include workshops, documentation, and interactive tutorials.',
    category: 'education',
    status: 'approved',
    funding: {
      requestedAmount: 25000,
      receivedAmount: 0,
      fundingGoal: 25000,
      currency: 'USDC',
      deadline: new Date('2024-04-30')
    },
    author: {
      stakeholderId: 'stakeholder-3',
      reputation: 78,
      previousProposals: 15
    },
    supporters: [],
    aiAnalysis: {
      qualityScore: 82,
      feasibilityScore: 88,
      impactScore: 95,
      riskAssessment: {
        level: 'low',
        factors: ['Well-defined scope', 'Experienced team'],
        mitigation: ['Regular check-ins', 'Community feedback']
      },
      recommendations: [
        'Include metrics for measuring success',
        'Consider different learning styles',
        'Plan for ongoing maintenance'
      ],
      confidence: 0.89
    },
    tags: ['education', 'community', 'governance', 'documentation'],
    attachments: [],
    externalLinks: [],
    deadline: new Date('2024-04-30')
  },
  {
    title: 'Research on Quadratic Voting Mechanisms',
    description: 'Conduct research on the effectiveness of quadratic voting in decentralized governance, including mathematical analysis, simulation studies, and real-world case studies. This research will inform future governance improvements.',
    category: 'research',
    status: 'under_review',
    funding: {
      requestedAmount: 75000,
      receivedAmount: 0,
      fundingGoal: 75000,
      currency: 'USDC',
      deadline: new Date('2024-06-30')
    },
    author: {
      stakeholderId: 'stakeholder-2',
      reputation: 92,
      previousProposals: 8
    },
    supporters: [],
    aiAnalysis: {
      qualityScore: 95,
      feasibilityScore: 85,
      impactScore: 92,
      riskAssessment: {
        level: 'medium',
        factors: ['Long timeline', 'High funding amount'],
        mitigation: ['Milestone-based funding', 'Regular progress reports']
      },
      recommendations: [
        'Consider collaboration with academic institutions',
        'Include specific research methodology',
        'Plan for peer review process'
      ],
      confidence: 0.91
    },
    tags: ['research', 'quadratic-voting', 'governance', 'mathematics'],
    attachments: [],
    externalLinks: [],
    deadline: new Date('2024-06-30')
  }
];

const seedMarkets: Omit<Market, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Q1 2024 Infrastructure Fund',
    description: 'Funding round focused on infrastructure projects including security audits, protocol upgrades, and developer tools. This fund aims to strengthen the technical foundation of our ecosystem.',
    type: 'qf',
    status: 'active',
    config: {
      votingMechanism: 'quadratic',
      fundingMechanism: 'quadratic',
      minVoteWeight: 0.1,
      maxVoteWeight: 1.0,
      totalFunding: 1000000,
      matchingPool: 500000
    },
    participants: [],
    proposals: [],
    timeline: {
      startDate: new Date('2024-01-01'),
      votingDeadline: new Date('2024-02-15'),
      fundingDeadline: new Date('2024-02-28')
    }
  },
  {
    name: 'Community Development Fund',
    description: 'Supporting community-driven initiatives including education programs, outreach activities, and community tools. This fund prioritizes projects that strengthen community engagement and participation.',
    type: 'qv',
    status: 'active',
    config: {
      votingMechanism: 'quadratic',
      fundingMechanism: 'linear',
      minVoteWeight: 0.1,
      maxVoteWeight: 1.0,
      totalFunding: 500000,
      matchingPool: 0
    },
    participants: [],
    proposals: [],
    timeline: {
      startDate: new Date('2024-01-15'),
      votingDeadline: new Date('2024-03-01'),
      fundingDeadline: new Date('2024-03-15')
    }
  }
];

const seedResources: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    type: 'funding',
    title: 'General Grant Pool',
    description: 'General purpose funding pool for innovative projects that don\'t fit into specific categories. This pool supports experimental and high-risk, high-reward initiatives.',
    value: {
      amount: 100000,
      currency: 'USDC',
      estimatedValue: 100000
    },
    availability: {
      status: 'available',
      quantity: 1,
      validUntil: new Date('2024-12-31')
    },
    provider: {
      stakeholderId: 'stakeholder-1',
      organization: 'Open Source Foundation',
      reputation: 85
    },
    requirements: {
      eligibility: [
        {
          type: 'stakeholder_status',
          value: 'active',
          operator: 'equals'
        },
        {
          type: 'reputation',
          value: 50,
          operator: 'greater_than'
        }
      ],
      applicationProcess: 'Submit detailed proposal with budget breakdown and timeline',
      evaluationCriteria: ['Innovation', 'Feasibility', 'Impact', 'Team capability']
    },
    metadata: {
      tags: ['funding', 'grant', 'general'],
      category: 'funding',
      location: 'global',
      language: ['en', 'es', 'fr']
    }
  },
  {
    type: 'expertise',
    title: 'Smart Contract Development',
    description: 'Expert smart contract development services including architecture design, implementation, testing, and deployment. Specialized in DeFi protocols and governance mechanisms.',
    value: {
      estimatedValue: 50000
    },
    availability: {
      status: 'available',
      quantity: 1,
      validUntil: new Date('2024-06-30')
    },
    provider: {
      stakeholderId: 'stakeholder-1',
      organization: 'Blockchain Solutions Inc.',
      reputation: 85
    },
    requirements: {
      eligibility: [
        {
          type: 'project_type',
          value: 'smart-contract',
          operator: 'equals'
        }
      ],
      applicationProcess: 'Submit project requirements and timeline',
      evaluationCriteria: ['Technical feasibility', 'Timeline', 'Budget']
    },
    metadata: {
      tags: ['expertise', 'smart-contracts', 'defi'],
      category: 'technical',
      location: 'remote',
      language: ['en']
    }
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await pool.query('DELETE FROM credit_exchanges');
    await pool.query('DELETE FROM credit_balances');
    await pool.query('DELETE FROM votes');
    await pool.query('DELETE FROM resources');
    await pool.query('DELETE FROM markets');
    await pool.query('DELETE FROM proposals');
    await pool.query('DELETE FROM stakeholders');

    console.log('🗑️  Cleared existing data');

    // Insert stakeholders
    console.log('👥 Inserting stakeholders...');
    for (const stakeholder of seedStakeholders) {
      const query = `
        INSERT INTO stakeholders (identity, profile, participation, preferences)
        VALUES ($1, $2, $3, $4)
        RETURNING id
      `;
      const values = [
        JSON.stringify(stakeholder.identity),
        JSON.stringify(stakeholder.profile),
        JSON.stringify(stakeholder.participation),
        JSON.stringify(stakeholder.preferences)
      ];
      const result = await pool.query(query, values);
      console.log(`✅ Created stakeholder: ${stakeholder.profile.name} (${result.rows[0].id})`);
    }

    // Insert proposals
    console.log('📝 Inserting proposals...');
    for (const proposal of seedProposals) {
      const query = `
        INSERT INTO proposals (title, description, category, status, funding, author, supporters, ai_analysis, tags, attachments, external_links, deadline)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id
      `;
      const values = [
        proposal.title,
        proposal.description,
        proposal.category,
        proposal.status,
        JSON.stringify(proposal.funding),
        JSON.stringify(proposal.author),
        JSON.stringify(proposal.supporters),
        JSON.stringify(proposal.aiAnalysis),
        proposal.tags,
        JSON.stringify(proposal.attachments),
        JSON.stringify(proposal.externalLinks),
        proposal.deadline
      ];
      const result = await pool.query(query, values);
      console.log(`✅ Created proposal: ${proposal.title} (${result.rows[0].id})`);
    }

    // Insert markets
    console.log('🏪 Inserting markets...');
    for (const market of seedMarkets) {
      const query = `
        INSERT INTO markets (name, description, type, status, config, participants, proposals, timeline)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
      `;
      const values = [
        market.name,
        market.description,
        market.type,
        market.status,
        JSON.stringify(market.config),
        JSON.stringify(market.participants),
        market.proposals,
        JSON.stringify(market.timeline)
      ];
      const result = await pool.query(query, values);
      console.log(`✅ Created market: ${market.name} (${result.rows[0].id})`);
    }

    // Insert resources
    console.log('💰 Inserting resources...');
    for (const resource of seedResources) {
      const query = `
        INSERT INTO resources (type, title, description, value, availability, provider, requirements, metadata)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
      `;
      const values = [
        resource.type,
        resource.title,
        resource.description,
        JSON.stringify(resource.value),
        JSON.stringify(resource.availability),
        JSON.stringify(resource.provider),
        JSON.stringify(resource.requirements),
        JSON.stringify(resource.metadata)
      ];
      const result = await pool.query(query, values);
      console.log(`✅ Created resource: ${resource.title} (${result.rows[0].id})`);
    }

    // Add some sample votes
    console.log('🗳️  Adding sample votes...');
    const voteQuery = `
      INSERT INTO votes (market_id, proposal_id, stakeholder_id, vote_weight, contribution, confidence, reasoning)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    // Get some IDs for voting
    const stakeholdersResult = await pool.query('SELECT id FROM stakeholders LIMIT 3');
    const proposalsResult = await pool.query('SELECT id FROM proposals LIMIT 3');
    const marketsResult = await pool.query('SELECT id FROM markets LIMIT 2');

    if (stakeholdersResult.rows.length > 0 && proposalsResult.rows.length > 0 && marketsResult.rows.length > 0) {
      const sampleVotes = [
        {
          marketId: marketsResult.rows[0].id,
          proposalId: proposalsResult.rows[0].id,
          stakeholderId: stakeholdersResult.rows[0].id,
          voteWeight: 0.8,
          contribution: 1000,
          confidence: 0.85,
          reasoning: 'Strong technical proposal with clear roadmap'
        },
        {
          marketId: marketsResult.rows[0].id,
          proposalId: proposalsResult.rows[1].id,
          stakeholderId: stakeholdersResult.rows[1].id,
          voteWeight: 0.9,
          contribution: 1500,
          confidence: 0.92,
          reasoning: 'Excellent community impact potential'
        },
        {
          marketId: marketsResult.rows[1].id,
          proposalId: proposalsResult.rows[2].id,
          stakeholderId: stakeholdersResult.rows[2].id,
          voteWeight: 0.7,
          contribution: 800,
          confidence: 0.78,
          reasoning: 'Important research with good methodology'
        }
      ];

      for (const vote of sampleVotes) {
        await pool.query(voteQuery, [
          vote.marketId,
          vote.proposalId,
          vote.stakeholderId,
          vote.voteWeight,
          vote.contribution,
          vote.confidence,
          vote.reasoning
        ]);
      }
      console.log(`✅ Added ${sampleVotes.length} sample votes`);
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Stakeholders: ${seedStakeholders.length}`);
    console.log(`- Proposals: ${seedProposals.length}`);
    console.log(`- Markets: ${seedMarkets.length}`);
    console.log(`- Resources: ${seedResources.length}`);
    console.log('- Sample votes: 3');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase().catch(console.error);
}

export { seedDatabase };
