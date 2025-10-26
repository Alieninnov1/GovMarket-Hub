import { Router, Request, Response } from 'express';
import { MarketModel } from '../models/market';
import { ProposalModel } from '../models/proposal';
import { QVQFEngine } from '../services/qvqfEngine';

const router = Router();
const marketModel = new MarketModel();
const proposalModel = new ProposalModel();
const qvqfEngine = new QVQFEngine();

// GET /api/markets - List markets
router.get('/', async (req: Request, res: Response) => {
  try {
    const filters = {
      type: req.query.type as string,
      status: req.query.status as string,
      limit: parseInt(req.query.limit as string) || 50,
      offset: parseInt(req.query.offset as string) || 0
    };

    const result = await marketModel.findAll(filters);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// GET /api/markets/:id - Get market details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await marketModel.findById(id);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(404).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// POST /api/markets - Create market
router.post('/', async (req: Request, res: Response) => {
  try {
    const marketData = req.body;
    
    // Validate required fields
    if (!marketData.name || !marketData.description || !marketData.type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, description, and type are required'
      });
    }

    const result = await marketModel.create(marketData);
    
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// PUT /api/markets/:id - Update market
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const result = await marketModel.update(id, updates);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(404).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// DELETE /api/markets/:id - Cancel market
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await marketModel.delete(id);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(404).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// POST /api/markets/:id/join - Join market
router.post('/:id/join', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { stakeholderId, contribution } = req.body;
    
    if (!stakeholderId || contribution === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: stakeholderId and contribution are required'
      });
    }

    const participant = {
      stakeholderId,
      voteWeight: 1.0, // Default vote weight
      contribution,
      participationScore: 0 // Will be calculated later
    };

    const result = await marketModel.addParticipant(id, participant);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// POST /api/markets/:id/vote - Submit votes
router.post('/:id/vote', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { votes } = req.body; // Array of votes
    
    if (!Array.isArray(votes) || votes.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Votes array is required and must not be empty'
      });
    }

    // Get market details
    const marketResult = await marketModel.findById(id);
    if (!marketResult.success || !marketResult.data) {
      return res.status(404).json({
        success: false,
        error: 'Market not found'
      });
    }

    const market = marketResult.data;

    // Process each vote
    const results = [];
    for (const vote of votes) {
      const proposalResult = await proposalModel.addSupporter(vote.proposalId, {
        stakeholderId: vote.stakeholderId,
        voteWeight: vote.voteWeight,
        contribution: vote.contribution,
        confidence: vote.confidence || 0.8
      });
      
      results.push({
        proposalId: vote.proposalId,
        success: proposalResult.success,
        error: proposalResult.error
      });
    }

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// GET /api/markets/:id/results - Get market results
router.get('/:id/results', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const marketResult = await marketModel.findById(id);
    
    if (!marketResult.success || !marketResult.data) {
      return res.status(404).json({
        success: false,
        error: 'Market not found'
      });
    }

    const market = marketResult.data;

    // If results already calculated, return them
    if (market.results) {
      return res.json({
        success: true,
        data: market.results
      });
    }

    // Calculate results if not already done
    const proposalsResult = await proposalModel.findAll({
      limit: 1000,
      offset: 0
    });

    if (!proposalsResult.success || !proposalsResult.data) {
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch proposals'
      });
    }

    const proposals = proposalsResult.data.data;
    const distribution = qvqfEngine.calculateDistribution(market, proposals);

    const results = {
      totalVotes: market.participants.length,
      totalFunding: market.config.totalFunding,
      winningProposals: Object.entries(distribution)
        .filter(([, amount]) => amount > 0)
        .map(([proposalId]) => proposalId),
      distribution: Object.entries(distribution).map(([proposalId, amount]) => ({
        proposalId,
        amount
      }))
    };

    // Save results to market
    await marketModel.setResults(id, results);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// POST /api/markets/:id/execute - Execute funding
router.post('/:id/execute', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const marketResult = await marketModel.findById(id);
    
    if (!marketResult.success || !marketResult.data) {
      return res.status(404).json({
        success: false,
        error: 'Market not found'
      });
    }

    const market = marketResult.data;

    if (market.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Market is not active'
      });
    }

    // Get results
    const resultsResponse = await fetch(`${req.protocol}://${req.get('host')}/api/markets/${id}/results`);
    const resultsData = await resultsResponse.json();

    if (!resultsData.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to calculate results'
      });
    }

    // Update market status to completed
    await marketModel.update(id, {
      status: 'completed',
      timeline: {
        ...market.timeline,
        completionDate: new Date()
      }
    });

    // Update proposal statuses based on funding
    const proposalsResult = await proposalModel.findAll({
      limit: 1000,
      offset: 0
    });

    if (proposalsResult.success && proposalsResult.data) {
      const proposals = proposalsResult.data.data;
      
      for (const proposal of proposals) {
        const funding = resultsData.data.distribution.find((d: any) => d.proposalId === proposal.id);
        if (funding && funding.amount > 0) {
          await proposalModel.update(proposal.id, {
            status: 'funded',
            funding: {
              ...proposal.funding,
              receivedAmount: funding.amount
            }
          });
        }
      }
    }

    res.json({
      success: true,
      data: {
        message: 'Funding executed successfully',
        results: resultsData.data
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;
