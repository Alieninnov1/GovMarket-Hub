import { Market, Proposal, Vote } from '../types';

export class QVQFEngine {
  /**
   * Calculate Quadratic Voting weights for a set of votes
   */
  calculateQVWeights(votes: Vote[]): { [stakeholderId: string]: number } {
    const weights: { [stakeholderId: string]: number } = {};
    
    // Group votes by stakeholder
    const stakeholderVotes: { [stakeholderId: string]: Vote[] } = {};
    votes.forEach(vote => {
      if (!stakeholderVotes[vote.stakeholderId]) {
        stakeholderVotes[vote.stakeholderId] = [];
      }
      stakeholderVotes[vote.stakeholderId].push(vote);
    });

    // Calculate QV weight for each stakeholder
    Object.entries(stakeholderVotes).forEach(([stakeholderId, stakeholderVotesList]) => {
      const totalVotes = stakeholderVotesList.length;
      const qvWeight = Math.sqrt(totalVotes);
      weights[stakeholderId] = qvWeight;
    });

    return weights;
  }

  /**
   * Calculate Quadratic Funding distribution
   */
  calculateQFDistribution(market: Market, proposals: Proposal[]): { [proposalId: string]: number } {
    const distribution: { [proposalId: string]: number } = {};
    
    if (market.type !== 'qf' && market.type !== 'hybrid') {
      throw new Error('Market must be QF or hybrid type for QF distribution');
    }

    // Get all votes for this market
    const marketProposals = proposals.filter(p => market.proposals.includes(p.id));
    
    // Calculate total matching pool
    const totalMatchingPool = market.config.matchingPool;
    
    // Calculate QF distribution for each proposal
    marketProposals.forEach(proposal => {
      const supporters = proposal.supporters.filter(s => 
        market.participants.some(p => p.stakeholderId === s.stakeholderId)
      );

      if (supporters.length === 0) {
        distribution[proposal.id] = 0;
        return;
      }

      // Calculate QF formula: (sum of sqrt(contributions))^2
      const sumSqrtContributions = supporters.reduce((sum, supporter) => {
        return sum + Math.sqrt(supporter.contribution);
      }, 0);

      const qfAmount = Math.pow(sumSqrtContributions, 2);
      distribution[proposal.id] = qfAmount;
    });

    // Normalize to match the available matching pool
    const totalQFAmount = Object.values(distribution).reduce((sum, amount) => sum + amount, 0);
    
    if (totalQFAmount > 0) {
      const scalingFactor = totalMatchingPool / totalQFAmount;
      Object.keys(distribution).forEach(proposalId => {
        distribution[proposalId] = Math.floor(distribution[proposalId] * scalingFactor);
      });
    }

    return distribution;
  }

  /**
   * Calculate linear funding distribution
   */
  calculateLinearDistribution(market: Market, proposals: Proposal[]): { [proposalId: string]: number } {
    const distribution: { [proposalId: string]: number } = {};
    
    const marketProposals = proposals.filter(p => market.proposals.includes(p.id));
    const totalFunding = market.config.totalFunding;
    
    // Simple linear distribution based on vote count
    const totalVotes = marketProposals.reduce((sum, proposal) => {
      return sum + proposal.supporters.length;
    }, 0);

    if (totalVotes === 0) {
      marketProposals.forEach(proposal => {
        distribution[proposal.id] = 0;
      });
      return distribution;
    }

    marketProposals.forEach(proposal => {
      const voteCount = proposal.supporters.length;
      const share = voteCount / totalVotes;
      distribution[proposal.id] = Math.floor(totalFunding * share);
    });

    return distribution;
  }

  /**
   * Calculate weighted funding distribution
   */
  calculateWeightedDistribution(market: Market, proposals: Proposal[]): { [proposalId: string]: number } {
    const distribution: { [proposalId: string]: number } = {};
    
    const marketProposals = proposals.filter(p => market.proposals.includes(p.id));
    const totalFunding = market.config.totalFunding;
    
    // Calculate total weighted votes
    let totalWeightedVotes = 0;
    const proposalWeights: { [proposalId: string]: number } = {};

    marketProposals.forEach(proposal => {
      const weightedVotes = proposal.supporters.reduce((sum, supporter) => {
        return sum + (supporter.voteWeight * supporter.contribution);
      }, 0);
      
      proposalWeights[proposal.id] = weightedVotes;
      totalWeightedVotes += weightedVotes;
    });

    if (totalWeightedVotes === 0) {
      marketProposals.forEach(proposal => {
        distribution[proposal.id] = 0;
      });
      return distribution;
    }

    // Distribute funding based on weighted votes
    marketProposals.forEach(proposal => {
      const weight = proposalWeights[proposal.id];
      const share = weight / totalWeightedVotes;
      distribution[proposal.id] = Math.floor(totalFunding * share);
    });

    return distribution;
  }

  /**
   * Calculate funding distribution based on market configuration
   */
  calculateDistribution(market: Market, proposals: Proposal[]): { [proposalId: string]: number } {
    switch (market.config.fundingMechanism) {
      case 'quadratic':
        return this.calculateQFDistribution(market, proposals);
      case 'linear':
        return this.calculateLinearDistribution(market, proposals);
      case 'weighted':
        return this.calculateWeightedDistribution(market, proposals);
      default:
        throw new Error(`Unsupported funding mechanism: ${market.config.fundingMechanism}`);
    }
  }

  /**
   * Calculate market analytics
   */
  calculateMarketAnalytics(market: Market, proposals: Proposal[], votes: Vote[]) {
    const marketProposals = proposals.filter(p => market.proposals.includes(p.id));
    
    const analytics = {
      totalParticipants: market.participants.length,
      totalProposals: marketProposals.length,
      totalVotes: votes.length,
      totalFunding: market.config.totalFunding,
      matchingPool: market.config.matchingPool,
      
      // Proposal statistics
      proposalStats: {
        averageSupporters: 0,
        averageFunding: 0,
        topProposal: null as string | null,
        leastSupported: null as string | null
      },
      
      // Participant statistics
      participantStats: {
        averageVotes: 0,
        mostActive: null as string | null,
        averageContribution: 0
      },
      
      // Funding distribution
      fundingDistribution: this.calculateDistribution(market, proposals)
    };

    // Calculate proposal statistics
    if (marketProposals.length > 0) {
      const totalSupporters = marketProposals.reduce((sum, p) => sum + p.supporters.length, 0);
      analytics.proposalStats.averageSupporters = totalSupporters / marketProposals.length;
      
      const totalFunding = Object.values(analytics.fundingDistribution).reduce((sum, amount) => sum + amount, 0);
      analytics.proposalStats.averageFunding = totalFunding / marketProposals.length;
      
      // Find top and least supported proposals
      const proposalSupportCounts = marketProposals.map(p => ({
        id: p.id,
        supporters: p.supporters.length
      })).sort((a, b) => b.supporters - a.supporters);
      
      if (proposalSupportCounts.length > 0) {
        analytics.proposalStats.topProposal = proposalSupportCounts[0].id;
        analytics.proposalStats.leastSupported = proposalSupportCounts[proposalSupportCounts.length - 1].id;
      }
    }

    // Calculate participant statistics
    if (market.participants.length > 0) {
      const totalVotes = votes.length;
      analytics.participantStats.averageVotes = totalVotes / market.participants.length;
      
      const totalContribution = market.participants.reduce((sum, p) => sum + p.contribution, 0);
      analytics.participantStats.averageContribution = totalContribution / market.participants.length;
      
      // Find most active participant
      const participantVoteCounts: { [stakeholderId: string]: number } = {};
      votes.forEach(vote => {
        participantVoteCounts[vote.stakeholderId] = (participantVoteCounts[vote.stakeholderId] || 0) + 1;
      });
      
      const mostActive = Object.entries(participantVoteCounts)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (mostActive) {
        analytics.participantStats.mostActive = mostActive[0];
      }
    }

    return analytics;
  }

  /**
   * Validate vote for QV constraints
   */
  validateVote(vote: Vote, market: Market, existingVotes: Vote[]): { valid: boolean; error?: string } {
    // Check if stakeholder is a market participant
    const isParticipant = market.participants.some(p => p.stakeholderId === vote.stakeholderId);
    if (!isParticipant) {
      return { valid: false, error: 'Stakeholder is not a market participant' };
    }

    // Check if proposal is in the market
    const isProposalInMarket = market.proposals.includes(vote.proposalId);
    if (!isProposalInMarket) {
      return { valid: false, error: 'Proposal is not in this market' };
    }

    // Check vote weight constraints
    if (vote.voteWeight < market.config.minVoteWeight || vote.voteWeight > market.config.maxVoteWeight) {
      return { 
        valid: false, 
        error: `Vote weight must be between ${market.config.minVoteWeight} and ${market.config.maxVoteWeight}` 
      };
    }

    // Check for duplicate votes (same stakeholder voting on same proposal)
    const duplicateVote = existingVotes.find(v => 
      v.stakeholderId === vote.stakeholderId && v.proposalId === vote.proposalId
    );
    if (duplicateVote) {
      return { valid: false, error: 'Stakeholder has already voted on this proposal' };
    }

    return { valid: true };
  }
}
