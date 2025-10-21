import { QdrantClient } from '@qdrant/js-client-rest';
import { RAGContext, SuggestedReply, Email } from '../models/emailModel';
import aiService from './aiService';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

class RAGService {
  private client: QdrantClient;
  private collectionName = 'email_context';
  private vectorSize = 768; // Gemini embedding dimension

  constructor() {
    const qdrantUrl = process.env.QDRANT_URL || 'http://localhost:6333';
    this.client = new QdrantClient({ url: qdrantUrl });
  }

  async initialize(): Promise<void> {
    try {
      const collections = await this.client.getCollections();
      const exists = collections.collections.some(
        (col) => col.name === this.collectionName
      );

      if (!exists) {
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: this.vectorSize,
            distance: 'Cosine',
          },
        });
        logger.info(`Created Qdrant collection: ${this.collectionName}`);

        // Add some default context documents
        await this.seedDefaultContext();
      }
    } catch (error) {
      logger.error({ error }, 'Failed to initialize Qdrant');
      throw error;
    }
  }

  private async seedDefaultContext(): Promise<void> {
    // Check if GEMINI API KEY is available
    if (!process.env.GEMINI_API_KEY) {
      logger.warn('GEMINI_API_KEY not configured - skipping context seeding');
      return;
    }

    const defaultContexts = [
      {
        text: 'Our product is an AI-powered email management system called ReachInbox. It helps sales teams manage their inbox efficiently by automatically categorizing emails and suggesting replies.',
        metadata: { type: 'product_info', category: 'overview' },
      },
      {
        text: 'We offer three pricing tiers: Starter ($29/month), Professional ($79/month), and Enterprise (custom pricing). All plans include AI categorization and unlimited email accounts.',
        metadata: { type: 'product_info', category: 'pricing' },
      },
      {
        text: 'Our AI categorizes emails into: Interested, Meeting Booked, Not Interested, Spam, and Out of Office. This helps you prioritize your inbox and never miss important leads.',
        metadata: { type: 'product_info', category: 'features' },
      },
      {
        text: 'We provide 24/7 customer support via email and chat. Enterprise customers get dedicated account managers and priority support.',
        metadata: { type: 'product_info', category: 'support' },
      },
      {
        text: 'To schedule a demo, you can book a time on our calendar at https://calendly.com/reachinbox/demo or reply to this email with your preferred time slots.',
        metadata: { type: 'product_info', category: 'demo' },
      },
      {
        text: 'Our system integrates seamlessly with Gmail, Outlook, and any IMAP-compatible email provider. Setup takes less than 5 minutes.',
        metadata: { type: 'product_info', category: 'integration' },
      },
    ];

    try {
      const points = await Promise.all(
        defaultContexts.map(async (ctx, idx) => {
          const embedding = await aiService.generateEmbedding(ctx.text);
          return {
            id: idx + 1,
            vector: embedding,
            payload: {
              text: ctx.text,
              ...ctx.metadata,
            },
          };
        })
      );

      await this.client.upsert(this.collectionName, {
        wait: true,
        points,
      });

      logger.info('Seeded default context documents');
    } catch (error) {
      logger.warn({ error }, 'Failed to seed default context - AI features will be limited');
    }
  }

  async addContext(text: string, metadata: Record<string, any> = {}): Promise<void> {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is required for adding context');
      }
      
      const embedding = await aiService.generateEmbedding(text);
      const id = Date.now();

      await this.client.upsert(this.collectionName, {
        wait: true,
        points: [
          {
            id,
            vector: embedding,
            payload: {
              text,
              ...metadata,
              createdAt: new Date().toISOString(),
            },
          },
        ],
      });

      logger.info({ id }, 'Context added successfully');
    } catch (error) {
      logger.error({ error }, 'Failed to add context');
      throw error;
    }
  }

  async searchContext(query: string, limit: number = 3): Promise<RAGContext> {
    try {
      if (!process.env.GEMINI_API_KEY) {
        logger.warn('GEMINI_API_KEY not configured - returning empty context');
        return { chunks: [], scores: [] };
      }
      
      const embedding = await aiService.generateEmbedding(query);

      const searchResult = await this.client.search(this.collectionName, {
        vector: embedding,
        limit,
      });

      const chunks = searchResult.map((result: any) => result.payload.text);
      const scores = searchResult.map((result: any) => result.score);

      return { chunks, scores };
    } catch (error) {
      logger.error({ error }, 'Failed to search context');
      throw error;
    }
  }

  async generateSuggestedReply(email: Email): Promise<SuggestedReply> {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is required for generating suggested replies');
      }
      
      const emailContent = `
Subject: ${email.subject}
From: ${email.from.name || email.from.address}
Body: ${email.bodyText || email.body || 'No content'}
      `.trim();

      // Search for relevant context
      const ragContext = await this.searchContext(emailContent);

      // Generate reply using AI with RAG context
      const reply = await aiService.generateReply(emailContent, ragContext.chunks);

      return {
        reply,
        context: ragContext.chunks,
        generatedAt: new Date(),
      };
    } catch (error) {
      logger.error({ error, emailId: email.id }, 'Failed to generate suggested reply');
      throw error;
    }
  }

  async deleteContext(id: number): Promise<void> {
    try {
      await this.client.delete(this.collectionName, {
        wait: true,
        points: [id],
      });
      logger.info({ id }, 'Context deleted successfully');
    } catch (error) {
      logger.error({ error, id }, 'Failed to delete context');
      throw error;
    }
  }

  async listContexts(limit: number = 100): Promise<any[]> {
    try {
      const result = await this.client.scroll(this.collectionName, {
        limit,
        with_payload: true,
        with_vector: false,
      });

      return result.points;
    } catch (error) {
      logger.error({ error }, 'Failed to list contexts');
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.getCollections();
      return true;
    } catch (error) {
      logger.error({ error }, 'Qdrant health check failed');
      return false;
    }
  }
}

export default new RAGService();
