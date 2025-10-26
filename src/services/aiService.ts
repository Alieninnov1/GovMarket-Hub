import { Proposal, Stakeholder, ProposalAnalysis, StakeholderMatch, Recommendation } from '../types';

export class AIService {
  private confidenceThreshold: number;

  constructor(confidenceThreshold: number = 0.7) {
    this.confidenceThreshold = confidenceThreshold;
  }

  /**
   * Analyze a proposal and provide quality assessment
   */
  async analyzeProposal(proposal: Proposal): Promise<ProposalAnalysis> {
    // Mock AI analysis - in real implementation, this would call ML models
    const analysis = this.mockProposalAnalysis(proposal);
    
    return {
      qualityScore: analysis.qualityScore,
      feasibilityScore: analysis.feasibilityScore,
      impactScore: analysis.impactScore,
      riskAssessment: analysis.riskAssessment,
      recommendations: analysis.recommendations,
      confidence: analysis.confidence,
      explanation: analysis.explanation
    };
  }

  /**
   * Match stakeholders to proposals based on skills and interests
   */
  async matchStakeholders(proposal: Proposal, stakeholders: Stakeholder[]): Promise<StakeholderMatch[]> {
    const matches: StakeholderMatch[] = [];

    stakeholders.forEach(stakeholder => {
      const matchScore = this.calculateMatchScore(proposal, stakeholder);
      
      if (matchScore > 0.3) { // Only include matches above threshold
        matches.push({
          stakeholderId: stakeholder.id,
          matchScore,
          reasons: this.generateMatchReasons(proposal, stakeholder),
          potentialContribution: this.generatePotentialContribution(proposal, stakeholder),
          collaborationHistory: {
            interactions: Math.floor(Math.random() * 10),
            successfulCollaborations: Math.floor(Math.random() * 5),
            averageRating: 3.5 + Math.random() * 1.5,
            lastInteraction: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
          }
        });
      }
    });

    return matches.sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Generate recommendations for a given context
   */
  async generateRecommendations(context: {
    proposal?: Proposal;
    stakeholder?: Stakeholder;
    market?: any;
    type: 'collaboration' | 'funding' | 'expertise' | 'timeline';
  }): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    switch (context.type) {
      case 'collaboration':
        recommendations.push(...this.generateCollaborationRecommendations(context));
        break;
      case 'funding':
        recommendations.push(...this.generateFundingRecommendations(context));
        break;
      case 'expertise':
        recommendations.push(...this.generateExpertiseRecommendations(context));
        break;
      case 'timeline':
        recommendations.push(...this.generateTimelineRecommendations(context));
        break;
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Explain an AI decision
   */
  async explainDecision(decisionId: string, decision: any): Promise<string> {
    // Mock explanation - in real implementation, this would use explainable AI techniques
    return `The AI decision for ${decisionId} was based on the following factors:
    1. Quality assessment: ${decision.qualityScore || 'N/A'} out of 100
    2. Feasibility analysis: ${decision.feasibilityScore || 'N/A'} out of 100
    3. Impact potential: ${decision.impactScore || 'N/A'} out of 100
    4. Risk evaluation: ${decision.riskLevel || 'N/A'}
    5. Stakeholder alignment: ${decision.stakeholderAlignment || 'N/A'}
    
    The confidence level is ${decision.confidence || 0.8} based on the available data and model performance.`;
  }

  private mockProposalAnalysis(proposal: Proposal): ProposalAnalysis {
    // Mock analysis based on proposal content
    const titleLength = proposal.title.length;
    const descriptionLength = proposal.description.length;
    const hasAttachments = proposal.attachments.length > 0;
    const hasExternalLinks = proposal.externalLinks.length > 0;
    const tagCount = proposal.tags.length;

    // Calculate quality score based on content richness
    let qualityScore = 50; // Base score
    qualityScore += Math.min(titleLength * 0.5, 20); // Title quality
    qualityScore += Math.min(descriptionLength * 0.1, 30); // Description quality
    qualityScore += hasAttachments ? 10 : 0; // Bonus for attachments
    qualityScore += hasExternalLinks ? 10 : 0; // Bonus for external links
    qualityScore += Math.min(tagCount * 2, 10); // Bonus for tags

    // Calculate feasibility score
    const feasibilityScore = 60 + Math.random() * 30; // Mock feasibility

    // Calculate impact score
    const impactScore = 50 + Math.random() * 40; // Mock impact

    // Determine risk level
    const riskFactors = [];
    if (proposal.funding.requestedAmount > 100000) riskFactors.push('High funding amount');
    if (proposal.deadline < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) riskFactors.push('Short timeline');
    if (proposal.author.previousProposals < 2) riskFactors.push('Inexperienced author');

    const riskLevel = riskFactors.length > 2 ? 'high' : riskFactors.length > 0 ? 'medium' : 'low';

    // Generate recommendations
    const recommendations = [];
    if (qualityScore < 70) recommendations.push('Improve proposal description and add more details');
    if (feasibilityScore < 60) recommendations.push('Consider breaking down into smaller, more manageable tasks');
    if (impactScore < 60) recommendations.push('Clarify the expected impact and benefits');
    if (riskLevel === 'high') recommendations.push('Address identified risk factors before proceeding');

    return {
      qualityScore: Math.min(Math.round(qualityScore), 100),
      feasibilityScore: Math.round(feasibilityScore),
      impactScore: Math.round(impactScore),
      riskAssessment: {
        level: riskLevel as 'low' | 'medium' | 'high',
        factors: riskFactors,
        mitigation: riskLevel === 'high' ? ['Regular check-ins', 'Milestone-based funding'] : []
      },
      recommendations,
      confidence: 0.7 + Math.random() * 0.2,
      explanation: `This proposal received a quality score of ${Math.round(qualityScore)} based on content richness, feasibility score of ${Math.round(feasibilityScore)} based on technical assessment, and impact score of ${Math.round(impactScore)} based on potential community benefit.`
    };
  }

  private calculateMatchScore(proposal: Proposal, stakeholder: Stakeholder): number {
    let score = 0;

    // Match based on skills
    const proposalSkills = this.extractSkillsFromText(proposal.description);
    const skillMatches = proposalSkills.filter(skill => 
      stakeholder.profile.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
    ).length;
    score += (skillMatches / Math.max(proposalSkills.length, 1)) * 0.4;

    // Match based on interests
    const interestMatches = proposal.tags.filter(tag =>
      stakeholder.profile.interests.some(interest => 
        interest.toLowerCase().includes(tag.toLowerCase())
      )
    ).length;
    score += (interestMatches / Math.max(proposal.tags.length, 1)) * 0.3;

    // Match based on category
    const categoryMatch = stakeholder.profile.interests.some(interest =>
      interest.toLowerCase().includes(proposal.category.toLowerCase())
    );
    score += categoryMatch ? 0.2 : 0;

    // Match based on reputation
    score += (stakeholder.profile.reputation / 100) * 0.1;

    return Math.min(score, 1);
  }

  private extractSkillsFromText(text: string): string[] {
    // Simple keyword extraction - in real implementation, use NLP
    const commonSkills = [
      'javascript', 'typescript', 'react', 'nodejs', 'python', 'solidity',
      'blockchain', 'defi', 'nft', 'web3', 'frontend', 'backend',
      'database', 'sql', 'mongodb', 'postgresql', 'docker', 'kubernetes',
      'aws', 'azure', 'gcp', 'git', 'github', 'design', 'ui', 'ux'
    ];

    return commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
  }

  private generateMatchReasons(proposal: Proposal, stakeholder: Stakeholder): string[] {
    const reasons = [];

    if (stakeholder.profile.skills.some(skill => 
      proposal.description.toLowerCase().includes(skill.toLowerCase())
    )) {
      reasons.push('Skills match proposal requirements');
    }

    if (stakeholder.profile.interests.some(interest =>
      proposal.tags.some(tag => tag.toLowerCase().includes(interest.toLowerCase()))
    )) {
      reasons.push('Interests align with proposal topic');
    }

    if (stakeholder.profile.reputation > 80) {
      reasons.push('High reputation stakeholder');
    }

    return reasons;
  }

  private generatePotentialContribution(proposal: Proposal, stakeholder: Stakeholder): string {
    const contributions = [
      'Technical expertise and implementation',
      'Community outreach and engagement',
      'Project management and coordination',
      'Code review and quality assurance',
      'Documentation and user guides',
      'Testing and bug fixing'
    ];

    return contributions[Math.floor(Math.random() * contributions.length)];
  }

  private generateCollaborationRecommendations(context: any): Recommendation[] {
    return [
      {
        type: 'collaboration',
        priority: 'high',
        description: 'Consider forming a team with complementary skills',
        actionItems: ['Identify key roles needed', 'Reach out to potential collaborators'],
        expectedOutcome: 'Improved proposal quality and execution capability',
        confidence: 0.8
      }
    ];
  }

  private generateFundingRecommendations(context: any): Recommendation[] {
    return [
      {
        type: 'funding',
        priority: 'medium',
        description: 'Consider breaking down into smaller funding milestones',
        actionItems: ['Define clear deliverables', 'Set up milestone-based payments'],
        expectedOutcome: 'Reduced risk and better project tracking',
        confidence: 0.7
      }
    ];
  }

  private generateExpertiseRecommendations(context: any): Recommendation[] {
    return [
      {
        type: 'expertise',
        priority: 'high',
        description: 'Seek additional expertise in identified areas',
        actionItems: ['Identify knowledge gaps', 'Find domain experts'],
        expectedOutcome: 'Enhanced proposal feasibility and quality',
        confidence: 0.9
      }
    ];
  }

  private generateTimelineRecommendations(context: any): Recommendation[] {
    return [
      {
        type: 'timeline',
        priority: 'medium',
        description: 'Consider extending timeline for better execution',
        actionItems: ['Review current timeline', 'Adjust milestones'],
        expectedOutcome: 'More realistic project delivery',
        confidence: 0.6
      }
    ];
  }
}

