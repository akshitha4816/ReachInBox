import { Router, Request, Response } from 'express';
import ragService from '../services/ragService';
import imapService from '../services/imapService';

const router = Router();

// Add context to RAG database
router.post('/context', async (req: Request, res: Response) => {
  try {
    const { text, metadata } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    await ragService.addContext(text, metadata || {});
    res.json({ message: 'Context added successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// List all contexts
router.get('/context', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const contexts = await ragService.listContexts(limit);
    res.json({ contexts, count: contexts.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete context by ID
router.delete('/context/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    await ragService.deleteContext(id);
    res.json({ message: 'Context deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get account status
router.get('/status', async (req: Request, res: Response) => {
  try {
    res.json({
      accountId: 'default',
      email: process.env.IMAP_USER,
      isActive: true,
      lastSyncedAt: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

// Shared sync handler
async function runSync(req: Request, res: Response) {
  try {
    const days = parseInt((req.query.days as string) || '30');

    if (!process.env.IMAP_USER || !process.env.IMAP_PASSWORD) {
      return res.status(400).json({
        error: 'IMAP_USER and IMAP_PASSWORD must be configured in environment',
      });
    }

    await imapService.connect();
    await imapService.syncInitialEmails(days);
    await imapService.startIdle();

    res.json({ message: 'IMAP sync completed and IDLE started', days });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// Trigger IMAP sync (connect → initial sync → start IDLE)
router.post('/sync', runSync);
// Convenience: allow GET so it works from the browser address bar
router.get('/sync', runSync);
