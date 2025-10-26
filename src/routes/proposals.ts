import { Router, Request, Response } from 'express';
import { ProposalModel } from '../models/proposal';
import { AIService } from '../services/aiService';

const router = Router();
const proposalModel = new ProposalModel();
const aiService = new AIService();

// GET /api/proposals - List proposals with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const filters = {
      category: req.query.category as string,
      status: req.query.status as string,
      authorId: req.query.authorId as string,
      limit: parseInt(req.query.limit as string) || 50,
      offset: parseInt(req.query.offset as string) || 0
    };

    const result = await proposalModel.findAll(filters);
    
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

// GET /api/proposals/:id - Get proposal details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await proposalModel.findById(id);
    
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

// POST /api/proposals - Create proposal
router.post('/', async (req: Request, res: Response) => {
  try {
    const proposalData = req.body;
    
    // Validate required fields
    if (!proposalData.title || !proposalData.description || !proposalData.author?.stakeholderId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, description, and author are required'
      });
    }

    // Generate AI analysis
    const aiAnalysis = await aiService.analyzeProposal(proposalData);
    proposalData.aiAnalysis = aiAnalysis;

    const result = await proposalModel.create(proposalData);
    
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

// PUT /api/proposals/:id - Update proposal
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // If description or title changed, re-analyze with AI
    if (updates.description || updates.title) {
      const currentProposal = await proposalModel.findById(id);
      if (currentProposal.success && currentProposal.data) {
        const updatedProposal = { ...currentProposal.data, ...updates };
        const aiAnalysis = await aiService.analyzeProposal(updatedProposal);
        updates.aiAnalysis = aiAnalysis;
      }
    }

    const result = await proposalModel.update(id, updates);
    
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

// DELETE /api/proposals/:id - Delete proposal
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await proposalModel.delete(id);
    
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

// POST /api/proposals/:id/vote - Vote on proposal
router.post('/:id/vote', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { stakeholderId, voteWeight, contribution, confidence, reasoning } = req.body;
    
    if (!stakeholderId || voteWeight === undefined || contribution === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: stakeholderId, voteWeight, and contribution are required'
      });
    }

    const supporter = {
      stakeholderId,
      voteWeight,
      contribution,
      confidence: confidence || 0.8
    };

    const result = await proposalModel.addSupporter(id, supporter);
    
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

// POST /api/proposals/:id/support - Support proposal
router.post('/:id/support', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { stakeholderId, contribution, message } = req.body;
    
    if (!stakeholderId || contribution === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: stakeholderId and contribution are required'
      });
    }

    const supporter = {
      stakeholderId,
      voteWeight: 1.0, // Default vote weight for support
      contribution,
      confidence: 0.8 // Default confidence
    };

    const result = await proposalModel.addSupporter(id, supporter);
    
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

// GET /api/proposals/:id/analytics - Get proposal analytics
router.get('/:id/analytics', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await proposalModel.findById(id);
    
    if (result.success && result.data) {
      const proposal = result.data;
      
      const analytics = {
        proposal: {
          id: proposal.id,
          title: proposal.title,
          status: proposal.status,
          category: proposal.category
        },
        funding: {
          requested: proposal.funding.requestedAmount,
          received: proposal.funding.receivedAmount,
          goal: proposal.funding.goal,
          currency: proposal.funding.currency,
          progress: (proposal.funding.receivedAmount / proposal.funding.goal) * 100
        },
        support: {
          totalSupporters: proposal.supporters.length,
          totalContributions: proposal.supporters.reduce((sum, s) => sum + s.contribution, 0),
          averageConfidence: proposal.supporters.reduce((sum, s) => sum + s.confidence, 0) / proposal.supporters.length || 0
        },
        ai: {
          qualityScore: proposal.aiAnalysis.qualityScore,
          feasibilityScore: proposal.aiAnalysis.feasibilityScore,
          impactScore: proposal.aiAnalysis.impactScore,
          confidence: proposal.aiAnalysis.confidence,
          recommendations: proposal.aiAnalysis.recommendations
        },
        timeline: {
          createdAt: proposal.createdAt,
          deadline: proposal.deadline,
          daysRemaining: Math.ceil((proposal.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        }
      };

      res.json({
        success: true,
        data: analytics
      });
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

export default router;
