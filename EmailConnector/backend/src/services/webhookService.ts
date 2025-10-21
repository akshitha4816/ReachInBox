import fetch from 'node-fetch';
import { WebhookPayload, Email, AICategory } from '../models/emailModel';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

class WebhookService {
  private slackWebhookUrl: string | undefined;
  private genericWebhookUrl: string | undefined;

  constructor() {
    this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
    this.genericWebhookUrl = process.env.WEBHOOK_SITE_URL;
  }

  async notifyInterested(email: Email, category: AICategory): Promise<void> {
    if (category !== 'Interested' && category !== 'Meeting Booked') {
      return; // Only notify for interested leads
    }

    const payload: WebhookPayload = {
      emailId: email.id,
      subject: email.subject,
      from: email.from,
      category,
      emailLink: `http://localhost:3000/emails/${email.id}`, // Update with your frontend URL
      timestamp: new Date(),
    };

    // Send to both webhooks in parallel
    const promises: Promise<void>[] = [];

    if (this.slackWebhookUrl) {
      promises.push(this.sendSlackNotification(payload));
    }

    if (this.genericWebhookUrl) {
      promises.push(this.sendGenericWebhook(payload));
    }

    await Promise.allSettled(promises);
  }

  private async sendSlackNotification(payload: WebhookPayload): Promise<void> {
    if (!this.slackWebhookUrl) {
      logger.warn('Slack webhook URL not configured');
      return;
    }

    try {
      const color = payload.category === 'Interested' ? '#36a64f' : '#2196F3';
      const slackMessage = {
        attachments: [
          {
            color,
            title: '🎯 New Lead Detected!',
            fields: [
              {
                title: 'Category',
                value: payload.category,
                short: true,
              },
              {
                title: 'From',
                value: payload.from.name 
                  ? `${payload.from.name} <${payload.from.address}>`
                  : payload.from.address,
                short: true,
              },
              {
                title: 'Subject',
                value: payload.subject,
                short: false,
              },
            ],
            actions: [
              {
                type: 'button',
                text: 'View Email',
                url: payload.emailLink,
              },
            ],
            footer: 'ReachInbox AI',
            ts: Math.floor(payload.timestamp.getTime() / 1000),
          },
        ],
      };

      const response = await fetch(this.slackWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slackMessage),
      });

      if (!response.ok) {
        throw new Error(`Slack webhook failed: ${response.statusText}`);
      }

      logger.info({ emailId: payload.emailId }, 'Slack notification sent successfully');
    } catch (error) {
      logger.error({ error, emailId: payload.emailId }, 'Failed to send Slack notification');
    }
  }

  private async sendGenericWebhook(payload: WebhookPayload): Promise<void> {
    if (!this.genericWebhookUrl) {
      logger.warn('Generic webhook URL not configured');
      return;
    }

    try {
      const response = await fetch(this.genericWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'lead_detected',
          data: payload,
        }),
      });

      if (!response.ok) {
        throw new Error(`Generic webhook failed: ${response.statusText}`);
      }

      logger.info({ emailId: payload.emailId }, 'Generic webhook sent successfully');
    } catch (error) {
      logger.error({ error, emailId: payload.emailId }, 'Failed to send generic webhook');
    }
  }

  async testWebhooks(): Promise<{ slack: boolean; generic: boolean }> {
    const testPayload: WebhookPayload = {
      emailId: 'test-123',
      subject: 'Test Email - Please Ignore',
      from: {
        name: 'Test User',
        address: 'test@example.com',
      },
      category: 'Interested',
      emailLink: 'http://localhost:3000/emails/test-123',
      timestamp: new Date(),
    };

    const results = { slack: false, generic: false };

    try {
      await this.sendSlackNotification(testPayload);
      results.slack = true;
    } catch (error) {
      logger.error({ error }, 'Slack test failed');
    }

    try {
      await this.sendGenericWebhook(testPayload);
      results.generic = true;
    } catch (error) {
      logger.error({ error }, 'Generic webhook test failed');
    }

    return results;
  }
}

export default new WebhookService();
