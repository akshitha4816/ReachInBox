import { Router, Request, Response } from 'express';
import elasticService from '../services/elasticService';
import ragService from '../services/ragService';
import { SearchQuery } from '../models/emailModel';

const router = Router();

// Get all emails (paginated)
router.get('/', async (req: Request, res: Response) => {
  try {
    const query: SearchQuery = {
      from: parseInt(req.query.from as string) || 0,
      size: parseInt(req.query.size as string) || 20,
      accountId: req.query.accountId as string,
      folder: req.query.folder as string,
      category: req.query.category as any,
    };

    const result = await elasticService.searchEmails(query);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Search emails
router.get('/search', async (req: Request, res: Response) => {
  try {
    const query: SearchQuery = {
      q: req.query.q as string,
      from: parseInt(req.query.from as string) || 0,
      size: parseInt(req.query.size as string) || 20,
      accountId: req.query.accountId as string,
      folder: req.query.folder as string,
      category: req.query.category as any,
    };

    if (req.query.startDate) {
      query.startDate = new Date(req.query.startDate as string);
    }

    if (req.query.endDate) {
      query.endDate = new Date(req.query.endDate as string);
    }

    const result = await elasticService.searchEmails(query);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get single email by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const email = await elasticService.getEmailById(req.params.id);
    
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    res.json(email);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate suggested reply for an email
router.post('/:id/suggest-reply', async (req: Request, res: Response) => {
  try {
    const email = await elasticService.getEmailById(req.params.id);
    
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }

    const suggestedReply = await ragService.generateSuggestedReply(email);
    res.json(suggestedReply);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update email (e.g., mark as read)
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { isRead, isFlagged, aiCategory } = req.body;
    const updates: any = {};

    if (typeof isRead === 'boolean') updates.isRead = isRead;
    if (typeof isFlagged === 'boolean') updates.isFlagged = isFlagged;
    if (aiCategory) updates.aiCategory = aiCategory;

    await elasticService.updateEmail(req.params.id, updates);
    
    const updatedEmail = await elasticService.getEmailById(req.params.id);
    res.json(updatedEmail);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete email
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await elasticService.deleteEmail(req.params.id);
    res.json({ message: 'Email deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
