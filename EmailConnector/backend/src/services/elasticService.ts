import { Client } from '@elastic/elasticsearch';
import { Email, SearchQuery, PaginatedResponse } from '../models/emailModel';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

class ElasticsearchService {
  private client: Client;
  private indexName = 'emails';

  constructor() {
    this.client = new Client({
      node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
    });
  }

  async initialize(): Promise<void> {
    try {
      const exists = await this.client.indices.exists({ index: this.indexName });

      if (!exists) {
        await this.client.indices.create({
          index: this.indexName,
          body: {
            mappings: {
              properties: {
                messageId: { type: 'keyword' },
                accountId: { type: 'keyword' },
                folder: { type: 'keyword' },
                subject: { type: 'text' },
                body: { type: 'text' },
                bodyText: { type: 'text' },
                bodyHtml: { type: 'text' },
                'from.address': { type: 'keyword' },
                'from.name': { type: 'text' },
                'to.address': { type: 'keyword' },
                'to.name': { type: 'text' },
                date: { type: 'date' },
                aiCategory: { type: 'keyword' },
                aiCategorizedAt: { type: 'date' },
                isRead: { type: 'boolean' },
                isFlagged: { type: 'boolean' },
                uid: { type: 'integer' },
                seq: { type: 'integer' },
                size: { type: 'integer' },
                createdAt: { type: 'date' },
                updatedAt: { type: 'date' },
              },
            },
            settings: {
              number_of_shards: 1,
              number_of_replicas: 0,
            },
          },
        });
        logger.info(`Created index: ${this.indexName}`);
      }
    } catch (error) {
      logger.error({ error }, 'Failed to initialize Elasticsearch');
      throw error;
    }
  }

  async indexEmail(email: Email): Promise<void> {
    try {
      await this.client.index({
        index: this.indexName,
        id: email.id,
        body: email,
      });
      logger.info({ emailId: email.id }, 'Email indexed successfully');
    } catch (error) {
      logger.error({ error, emailId: email.id }, 'Failed to index email');
      throw error;
    }
  }

  async updateEmail(id: string, updates: Partial<Email>): Promise<void> {
    try {
      await this.client.update({
        index: this.indexName,
        id,
        body: {
          doc: {
            ...updates,
            updatedAt: new Date(),
          },
        },
      });
      logger.info({ emailId: id }, 'Email updated successfully');
    } catch (error) {
      logger.error({ error, emailId: id }, 'Failed to update email');
      throw error;
    }
  }

  async getEmailById(id: string): Promise<Email | null> {
    try {
      const result = await this.client.get({
        index: this.indexName,
        id,
      });
      return (result.body as any)._source as Email;
    } catch (error: any) {
      if (error.meta?.statusCode === 404) {
        return null;
      }
      logger.error({ error, emailId: id }, 'Failed to get email');
      throw error;
    }
  }

  async searchEmails(query: SearchQuery): Promise<PaginatedResponse<Email>> {
    try {
      // Try Elasticsearch first
      const from = query.from || 0;
      const size = query.size || 20;

      const must: any[] = [];
      const filter: any[] = [];

      if (query.q) {
        must.push({
          multi_match: {
            query: query.q,
            fields: ['subject^2', 'bodyText', 'from.name', 'from.address'],
            type: 'best_fields',
            fuzziness: 'AUTO',
          },
        });
      }

      if (query.accountId) {
        filter.push({ term: { accountId: query.accountId } });
      }

      if (query.folder) {
        filter.push({ term: { folder: query.folder } });
      }

      if (query.category) {
        filter.push({ term: { aiCategory: query.category } });
      }

      if (query.startDate || query.endDate) {
        const dateRange: any = {};
        if (query.startDate) dateRange.gte = query.startDate;
        if (query.endDate) dateRange.lte = query.endDate;
        filter.push({ range: { date: dateRange } });
      }

      const searchQuery: any = {
        index: this.indexName,
        from,
        size,
        body: {
          query: {
            bool: {
              must: must.length > 0 ? must : [{ match_all: {} }],
              filter,
            },
          },
          sort: [{ date: { order: 'desc' } }],
        },
      };

      const result = await this.client.search(searchQuery);
      const hits = (result.body as any).hits.hits;
      const total = typeof (result.body as any).hits.total === 'number' 
        ? (result.body as any).hits.total 
        : (result.body as any).hits.total?.value || 0;

      const emails = hits.map((hit: any) => ({
        ...hit._source,
        id: hit._id,
      })) as Email[];

      return {
        data: emails,
        total,
        page: Math.floor(from / size) + 1,
        pageSize: size,
        hasMore: from + size < total,
      };
    } catch (error) {
      logger.error({ error, query }, 'Failed to search emails');
      throw error;
    }
  }

  async deleteEmail(id: string): Promise<void> {
    try {
      await this.client.delete({
        index: this.indexName,
        id,
      });
      logger.info({ emailId: id }, 'Email deleted successfully');
    } catch (error) {
      logger.error({ error, emailId: id }, 'Failed to delete email');
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const health = await this.client.cluster.health();
      return (health.body as any).status === 'green' || (health.body as any).status === 'yellow';
    } catch (error) {
      logger.error({ error }, 'Elasticsearch health check failed');
      return false;
    }
  }
}

export default new ElasticsearchService();
