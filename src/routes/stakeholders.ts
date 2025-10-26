import { Router, Request, Response } from 'express';
import { StakeholderModel } from '../models/stakeholder';
import { ApiResponse } from '../types';

const router = Router();
const stakeholderModel = new StakeholderModel();

// GET /api/stakeholders - List stakeholders
router.get('/', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await stakeholderModel.findAll(limit, offset);
    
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

// GET /api/stakeholders/:id - Get stakeholder details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await stakeholderModel.findById(id);
    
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

// POST /api/stakeholders - Create/register stakeholder
router.post('/', async (req: Request, res: Response) => {
  try {
    const stakeholderData = req.body;
    
    // Validate required fields
    if (!stakeholderData.identity?.walletAddress || !stakeholderData.profile?.name) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: walletAddress and name are required'
      });
    }

    const result = await stakeholderModel.create(stakeholderData);
    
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

// PUT /api/stakeholders/:id - Update stakeholder profile
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const result = await stakeholderModel.update(id, updates);
    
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

// DELETE /api/stakeholders/:id - Deactivate stakeholder
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await stakeholderModel.delete(id);
    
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

// GET /api/stakeholders/:id/reputation - Get reputation score
router.get('/:id/reputation', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await stakeholderModel.findById(id);
    
    if (result.success && result.data) {
      res.json({
        success: true,
        data: {
          reputation: result.data.profile.reputation,
          trustScore: result.data.profile.trustScore,
          participation: result.data.participation
        }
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

// GET /api/stakeholders/:id/participation - Get participation history
router.get('/:id/participation', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await stakeholderModel.findById(id);
    
    if (result.success && result.data) {
      res.json({
        success: true,
        data: {
          totalVotes: result.data.participation.totalVotes,
          proposalsSubmitted: result.data.participation.proposalsSubmitted,
          proposalsFunded: result.data.participation.proposalsFunded,
          collaborationScore: result.data.participation.collaborationScore
        }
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
