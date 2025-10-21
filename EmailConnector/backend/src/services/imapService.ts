import Imap from 'imap';
import { simpleParser, ParsedMail } from 'mailparser';
import { Email, EmailAddress, EmailAttachment } from '../models/emailModel';
import elasticService from './elasticService';
import aiService from './aiService';
import webhookService from './webhookService';
import pino from 'pino';
import { EventEmitter } from 'events';
import { ConnectionOptions } from 'tls';

// Logger
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

// IMAP config interface
interface ImapConfig {
  user: string;
  password: string;
  host: string;
  port: number;
  tls: boolean;
  tlsOptions?: ConnectionOptions;
  authTimeout?: number;
  connTimeout?: number;
  debug?: (msg: string) => void;
}

// IMAP message attributes type
interface ImapMessageAttributes {
  uid: number;
  flags: string[];
  size: number;
}

// IMAP interface extended for IDLE
interface ImapWithIdle extends Imap {
  idle(): void;
  idleDone(): void;
}

class ImapService extends EventEmitter {
  private imap: ImapWithIdle | null = null;
  private accountId = 'default';
  private config: ImapConfig;
  private idleTimeout: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private isIdling = false;
  private isConnecting = false;

  constructor() {
    super();

    this.config = {
      user: process.env.IMAP_USER || '',
      password: process.env.IMAP_PASSWORD || '',
      host: process.env.IMAP_HOST || 'imap.gmail.com',
      port: parseInt(process.env.IMAP_PORT || '993'),
      tls: process.env.IMAP_TLS === 'true',
      tlsOptions: { rejectUnauthorized: false } as ConnectionOptions,
      authTimeout: 20000,
      connTimeout: 20000,
      debug: (msg: string) => console.log('[IMAP DEBUG]', msg),
    };
  }

  /** Connect to IMAP */
  async connect(): Promise<void> {
    if (this.isConnecting || (this.imap && this.imap.state !== 'disconnected')) return;

    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      this.imap = new Imap(this.config) as ImapWithIdle;

      this.imap.once('ready', () => {
        logger.info('✅ Successfully authenticated with IMAP');
        this.reconnectAttempts = 0;
        this.isConnecting = false;
        resolve();
      });

      this.imap.once('error', (err: Error) => {
        logger.error({ error: err }, 'IMAP connection error');
        this.isConnecting = false;
        this.handleReconnect();
        reject(err);
      });

      this.imap.once('end', () => {
        logger.info('IMAP connection ended');
        this.isConnecting = false;
        // Only reconnect if not manually disconnecting
        if (this.reconnectAttempts < this.maxReconnectAttempts) this.handleReconnect();
      });

      this.imap.connect();
    });
  }

  /** Reconnect logic with exponential backoff */
  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts) + Math.random() * 1000, 30000);

    logger.info({ attempt: this.reconnectAttempts, delay }, 'Reconnecting to IMAP...');
    setTimeout(() => this.connect().catch(err => logger.error({ error: err }, 'Reconnection failed')), delay);
  }

  /** Initial sync for past N days */
  async syncInitialEmails(days: number = 30): Promise<void> {
    if (!this.imap) throw new Error('IMAP not connected');

    return new Promise((resolve, reject) => {
      this.imap!.openBox('INBOX', false, (err) => {
        if (err) return reject(err);

        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - days);

        const searchCriteria = ['ALL', ['SINCE', sinceDate]];

        this.imap!.search(searchCriteria, (searchErr, uids) => {
          if (searchErr) return reject(searchErr);
          if (!uids || uids.length === 0) return resolve();

          logger.info({ count: uids.length }, 'Fetching emails for initial sync');
          this.fetchEmails(uids).then(resolve).catch(reject);
        });
      });
    });
  }

  /** Fetch emails by UID */
  private async fetchEmails(uids: number[]): Promise<void> {
    if (!this.imap) return;

    const fetch = this.imap.fetch(uids, { bodies: '', struct: true });
    const promises: Promise<void>[] = [];

    fetch.on('message', (msg, seqno) => {
      const promise = new Promise<void>((resolve) => {
        let buffer = '';
        let attributes: ImapMessageAttributes | null = null;

        msg.on('body', stream => stream.on('data', chunk => buffer += chunk.toString('utf8')));
        msg.once('attributes', attrs => attributes = attrs);

        msg.once('end', async () => {
          try {
            const parsed = await simpleParser(buffer);
            if (attributes) {
              const email = await this.parseEmail(parsed, attributes, seqno);

              await elasticService.indexEmail(email);
              const categoryResult = await aiService.categorizeEmail(email);
              await elasticService.updateEmail(email.id, {
                aiCategory: categoryResult.category,
                aiCategorizedAt: new Date(),
              });
              await webhookService.notifyInterested(email, categoryResult.category);

              logger.info({ emailId: email.id, category: categoryResult.category }, 'Email processed');
            }
          } catch (error) {
            logger.error({ error, seqno }, 'Failed to process email');
          }
          resolve();
        });
      });
      promises.push(promise);
    });

    fetch.once('error', err => logger.error({ error: err }, 'Fetch error'));
    fetch.once('end', () => logger.info('Fetch completed'));

    await Promise.all(promises);
  }

  /** Parse raw email into your model */
  private async parseEmail(parsed: ParsedMail, attributes: ImapMessageAttributes, seqno: number): Promise<Email> {
    const from: EmailAddress = {
      name: parsed.from?.text || '',
      address: parsed.from?.value?.[0]?.address || '',
    };

    const to: EmailAddress[] = ((parsed.to as { value?: { name?: string; address: string }[] })?.value || []).map(addr => ({
      name: addr.name || '',
      address: addr.address || '',
    }));

    const attachments: EmailAttachment[] = (parsed.attachments || []).map(att => ({
      filename: att.filename || 'unknown',
      contentType: att.contentType,
      size: att.size,
      contentId: att.contentId,
    }));

    return {
      id: `${this.accountId}_${attributes.uid}`,
      messageId: parsed.messageId || `${attributes.uid}`,
      accountId: this.accountId,
      folder: 'INBOX',
      subject: parsed.subject || '(No Subject)',
      from,
      to,
      cc: ((parsed.cc as { value?: { name?: string; address: string }[] })?.value || []).map(addr => ({ name: addr.name || '', address: addr.address || '' })),
      date: parsed.date || new Date(),
      body: parsed.text || parsed.html || '',
      bodyText: parsed.text || undefined,
      bodyHtml: parsed.html || undefined,
      headers: Object.fromEntries(parsed.headers) as Record<string, string>,
      attachments: attachments.length > 0 ? attachments : undefined,
      isRead: attributes.flags?.includes('\\Seen') || false,
      isFlagged: attributes.flags?.includes('\\Flagged') || false,
      uid: attributes.uid,
      seq: seqno,
      size: attributes.size,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /** Start listening for new emails */
  async startIdle(): Promise<void> {
    if (!this.imap) throw new Error('IMAP not connected');
    this.imap.openBox('INBOX', false, (err) => {
      if (err) return logger.error({ error: err }, 'Failed to open inbox for IDLE');
      this.enterIdle();
    });
  }

  /** Enter IDLE mode */
  private enterIdle(): void {
    if (!this.imap || this.isIdling) return;

    logger.info('Entering IDLE mode');
    this.isIdling = true;

    this.imap.on('mail', async (numNew: number) => {
      logger.info({ numNew }, 'New mail notification received');
      await this.exitIdle();
      await this.fetchNewEmails();
      this.enterIdle();
    });

    try {
      this.imap.idle();
      const idleTimeout = parseInt(process.env.IDLE_TIMEOUT || '1740000');
      this.idleTimeout = setTimeout(async () => {
        logger.info('IDLE watchdog timeout, refreshing...');
        await this.exitIdle();
        this.enterIdle();
      }, idleTimeout);
    } catch (error) {
      logger.error({ error }, 'Failed to enter IDLE');
      this.isIdling = false;
    }
  }

  /** Exit IDLE mode */
  private async exitIdle(): Promise<void> {
    if (!this.imap || !this.isIdling) return;
    return new Promise(resolve => {
      if (this.idleTimeout) clearTimeout(this.idleTimeout);
      try { 
        this.imap?.idleDone(); 
      } catch (error) { 
        logger.error({ error }, 'Error exiting IDLE'); 
      } finally {
        this.isIdling = false;
        resolve();
      }
    });
  }

  /** Fetch unseen emails */
  private async fetchNewEmails(): Promise<void> {
    if (!this.imap) return;
    return new Promise((resolve, reject) => {
      this.imap!.search(['UNSEEN'], async (err, uids) => {
        if (err) return reject(err);
        if (!uids || uids.length === 0) return resolve();
        await this.fetchEmails(uids);
        resolve();
      });
    });
  }

  /** Disconnect cleanly */
  async disconnect(): Promise<void> {
    if (this.idleTimeout) clearTimeout(this.idleTimeout);
    if (this.imap) {
      this.isConnecting = true; // prevent reconnect
      await this.exitIdle();
      this.imap.end();
      this.imap = null;
      this.isConnecting = false;
    }
  }
}

export default new ImapService();
