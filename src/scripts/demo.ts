import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Demo data
const demoStakeholder = {
  identity: {
    walletAddress: '0x9999999999999999999999999999999999999999',
    ensName: 'demo.eth',
    githubUsername: 'demo-user',
    verifiedCredentials: []
  },
  profile: {
    name: 'Demo User',
    bio: 'Demo stakeholder for testing the GovMarket Hub API',
    skills: ['javascript', 'typescript', 'react'],
    interests: ['defi', 'governance'],
    reputation: 75,
    trustScore: 80
  },
  participation: {
    totalVotes: 0,
    proposalsSubmitted: 0,
    proposalsFunded: 0,
    collaborationScore: 0
  },
  preferences: {
    notificationSettings: {
      email: true,
      push: true,
      sms: false,
      frequency: 'daily'
    },
    privacyLevel: 'public',
    language: 'en'
  }
};

const demoProposal = {
  title: 'Demo API Integration Project',
  description: 'A demonstration project to showcase the GovMarket Hub API capabilities including proposal submission, voting, and funding mechanisms.',
  category: 'infrastructure',
  status: 'draft',
  funding: {
    requestedAmount: 30000,
    receivedAmount: 0,
    fundingGoal: 30000,
    currency: 'USDC',
    deadline: new Date('2024-05-01')
  },
  author: {
    stakeholderId: '', // Will be filled after stakeholder creation
    reputation: 75,
    previousProposals: 0
  },
  supporters: [],
  tags: ['demo', 'api', 'integration', 'testing'],
  attachments: [],
  externalLinks: [],
  deadline: new Date('2024-05-01')
};

const demoMarket = {
  name: 'Demo Market - API Testing',
  description: 'A demonstration market for testing the GovMarket Hub API functionality including QV/QF mechanisms.',
  type: 'qf',
  status: 'active',
  config: {
    votingMechanism: 'quadratic',
    fundingMechanism: 'quadratic',
    minVoteWeight: 0.1,
    maxVoteWeight: 1.0,
    totalFunding: 100000,
    matchingPool: 50000
  },
  participants: [],
  proposals: [],
  timeline: {
    startDate: new Date(),
    votingDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    fundingDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)  // 45 days from now
  }
};

async function runDemo() {
  console.log('🚀 Starting GovMarket Hub API Demo\n');

  try {
    // 1. Health Check
    console.log('1️⃣  Health Check');
    const healthResponse = await axios.get(`${API_BASE_URL.replace('/api', '')}/health`);
    console.log(`✅ Server Status: ${healthResponse.data.status}`);
    console.log(`⏱️  Uptime: ${Math.round(healthResponse.data.uptime)}s\n`);

    // 2. Create Stakeholder
    console.log('2️⃣  Creating Demo Stakeholder');
    const stakeholderResponse = await axios.post(`${API_BASE_URL}/stakeholders`, demoStakeholder);
    const stakeholderId = stakeholderResponse.data.data.id;
    console.log(`✅ Created stakeholder: ${stakeholderResponse.data.data.profile.name}`);
    console.log(`🆔 Stakeholder ID: ${stakeholderId}\n`);

    // 3. Create Proposal
    console.log('3️⃣  Creating Demo Proposal');
    demoProposal.author.stakeholderId = stakeholderId;
    const proposalResponse = await axios.post(`${API_BASE_URL}/proposals`, demoProposal);
    const proposalId = proposalResponse.data.data.id;
    console.log(`✅ Created proposal: ${proposalResponse.data.data.title}`);
    console.log(`🆔 Proposal ID: ${proposalId}`);
    console.log(`🤖 AI Analysis - Quality: ${proposalResponse.data.data.aiAnalysis.qualityScore}/100`);
    console.log(`🤖 AI Analysis - Feasibility: ${proposalResponse.data.data.aiAnalysis.feasibilityScore}/100`);
    console.log(`🤖 AI Analysis - Impact: ${proposalResponse.data.data.aiAnalysis.impactScore}/100\n`);

    // 4. Create Market
    console.log('4️⃣  Creating Demo Market');
    const marketResponse = await axios.post(`${API_BASE_URL}/markets`, demoMarket);
    const marketId = marketResponse.data.data.id;
    console.log(`✅ Created market: ${marketResponse.data.data.name}`);
    console.log(`🆔 Market ID: ${marketId}`);
    console.log(`💰 Total Funding: ${marketResponse.data.data.config.totalFunding} USDC`);
    console.log(`🎯 Matching Pool: ${marketResponse.data.data.config.matchingPool} USDC\n`);

    // 5. Join Market
    console.log('5️⃣  Joining Market');
    const joinResponse = await axios.post(`${API_BASE_URL}/markets/${marketId}/join`, {
      stakeholderId,
      contribution: 2000
    });
    console.log(`✅ Joined market with contribution: 2000 USDC\n`);

    // 6. Add Proposal to Market
    console.log('6️⃣  Adding Proposal to Market');
    const addProposalResponse = await axios.put(`${API_BASE_URL}/markets/${marketId}`, {
      proposals: [proposalId]
    });
    console.log(`✅ Added proposal to market\n`);

    // 7. Vote on Proposal
    console.log('7️⃣  Voting on Proposal');
    const voteResponse = await axios.post(`${API_BASE_URL}/proposals/${proposalId}/vote`, {
      stakeholderId,
      voteWeight: 0.8,
      contribution: 1500,
      confidence: 0.85,
      reasoning: 'Strong technical proposal with clear implementation plan'
    });
    console.log(`✅ Voted on proposal with weight: 0.8, contribution: 1500 USDC\n`);

    // 8. Get Proposal Analytics
    console.log('8️⃣  Getting Proposal Analytics');
    const analyticsResponse = await axios.get(`${API_BASE_URL}/proposals/${proposalId}/analytics`);
    const analytics = analyticsResponse.data.data;
    console.log(`📊 Proposal Analytics:`);
    console.log(`   - Status: ${analytics.proposal.status}`);
    console.log(`   - Funding Progress: ${analytics.funding.progress.toFixed(1)}%`);
    console.log(`   - Supporters: ${analytics.support.totalSupporters}`);
    console.log(`   - Total Contributions: ${analytics.support.totalContributions} USDC`);
    console.log(`   - AI Quality Score: ${analytics.ai.qualityScore}/100`);
    console.log(`   - AI Feasibility Score: ${analytics.ai.feasibilityScore}/100`);
    console.log(`   - AI Impact Score: ${analytics.ai.impactScore}/100\n`);

    // 9. Get Market Results
    console.log('9️⃣  Calculating Market Results');
    const resultsResponse = await axios.get(`${API_BASE_URL}/markets/${marketId}/results`);
    const results = resultsResponse.data.data;
    console.log(`📈 Market Results:`);
    console.log(`   - Total Votes: ${results.totalVotes}`);
    console.log(`   - Total Funding: ${results.totalFunding} USDC`);
    console.log(`   - Winning Proposals: ${results.winningProposals.length}`);
    console.log(`   - Funding Distribution:`);
    results.distribution.forEach((dist: any) => {
      console.log(`     * Proposal ${dist.proposalId}: ${dist.amount} USDC`);
    });
    console.log('');

    // 10. List All Stakeholders
    console.log('🔟 Listing All Stakeholders');
    const stakeholdersResponse = await axios.get(`${API_BASE_URL}/stakeholders`);
    console.log(`👥 Found ${stakeholdersResponse.data.data.length} stakeholders:`);
    stakeholdersResponse.data.data.forEach((stakeholder: any) => {
      console.log(`   - ${stakeholder.profile.name} (${stakeholder.profile.reputation} reputation)`);
    });
    console.log('');

    // 11. List All Proposals
    console.log('1️⃣1️⃣  Listing All Proposals');
    const proposalsResponse = await axios.get(`${API_BASE_URL}/proposals`);
    console.log(`📝 Found ${proposalsResponse.data.data.length} proposals:`);
    proposalsResponse.data.data.forEach((proposal: any) => {
      console.log(`   - ${proposal.title} (${proposal.status})`);
    });
    console.log('');

    // 12. List All Markets
    console.log('1️⃣2️⃣  Listing All Markets');
    const marketsResponse = await axios.get(`${API_BASE_URL}/markets`);
    console.log(`🏪 Found ${marketsResponse.data.data.length} markets:`);
    marketsResponse.data.data.forEach((market: any) => {
      console.log(`   - ${market.name} (${market.status})`);
    });
    console.log('');

    console.log('🎉 Demo completed successfully!');
    console.log('\n📋 Summary of API Endpoints Tested:');
    console.log('✅ Health Check - GET /health');
    console.log('✅ Create Stakeholder - POST /api/stakeholders');
    console.log('✅ Create Proposal - POST /api/proposals');
    console.log('✅ Create Market - POST /api/markets');
    console.log('✅ Join Market - POST /api/markets/:id/join');
    console.log('✅ Vote on Proposal - POST /api/proposals/:id/vote');
    console.log('✅ Get Proposal Analytics - GET /api/proposals/:id/analytics');
    console.log('✅ Get Market Results - GET /api/markets/:id/results');
    console.log('✅ List Stakeholders - GET /api/stakeholders');
    console.log('✅ List Proposals - GET /api/proposals');
    console.log('✅ List Markets - GET /api/markets');

  } catch (error: any) {
    console.error('❌ Demo failed:', error.response?.data || error.message);
  }
}

// Run demo if this file is executed directly
if (require.main === module) {
  runDemo().catch(console.error);
}

export { runDemo };
