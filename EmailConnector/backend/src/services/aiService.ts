import { GoogleGenerativeAI } from '@google/generative-ai';
import { AICategory, AICategoryResponse, Email } from '../models/emailModel';
import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

class AIService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;
  private initialized = false;

  private initialize() {
    if (this.initialized) return;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ 
      model: 'gemini-pro'
    });
    this.initialized = true;
  }

  async categorizeEmail(email: Email): Promise<AICategoryResponse> {
    try {
      this.initialize();
      const prompt = this.buildCategorizationPrompt(email);

      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 256,
        },
      });

      const response = await result.response;
      const text = response.text();
      
      // Parse the JSON response
      const parsed = this.parseCategorizationResponse(text);
      
      logger.info({ 
        emailId: email.id, 
        category: parsed.category 
      }, 'Email categorized successfully');

      return parsed;
    } catch (error) {
      logger.error({ error, emailId: email.id }, 'Failed to categorize email');
      
      // Return default category on error
      return {
        category: 'Uncategorized',
        confidence: 0,
        reasoning: 'Failed to categorize',
      };
    }
  }

  private buildCategorizationPrompt(email: Email): string {
    return `Analyze the following email and categorize it into one of these categories:
- Interested: The sender shows interest in the product/service or wants to continue the conversation
- Meeting Booked: The sender confirms a meeting or asks to schedule one
- Not Interested: The sender declines or shows no interest
- Spam: Unsolicited promotional content or irrelevant messages
- Out of Office: Automated out-of-office reply

Email Details:
From: ${email.from.address}${email.from.name ? ` (${email.from.name})` : ''}
Subject: ${email.subject}
Body: ${email.bodyText || email.body || 'No content'}

Respond in JSON format:
{
  "category": "one of the categories above",
  "confidence": 0.0 to 1.0,
  "reasoning": "brief explanation"
}`;
  }

  private parseCategorizationResponse(text: string): AICategoryResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate category
      const validCategories: AICategory[] = [
        'Interested',
        'Meeting Booked',
        'Not Interested',
        'Spam',
        'Out of Office',
        'Uncategorized',
      ];

      const category = validCategories.includes(parsed.category)
        ? parsed.category
        : 'Uncategorized';

      return {
        category,
        confidence: parsed.confidence || 0.5,
        reasoning: parsed.reasoning || '',
      };
    } catch (error) {
      logger.error({ error, text }, 'Failed to parse categorization response');
      return {
        category: 'Uncategorized',
        confidence: 0,
        reasoning: 'Parse error',
      };
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      this.initialize();
      const embeddingModel = this.genAI!.getGenerativeModel({ 
        model: 'embedding-001' 
      });
      
      const result = await embeddingModel.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      logger.error({ error }, 'Failed to generate embedding');
      throw error;
    }
  }

  async generateReply(emailContent: string, contextChunks: string[]): Promise<string> {
    try {
      this.initialize();
      const prompt = this.buildReplyPrompt(emailContent, contextChunks);

      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      });

      const response = await result.response;
      const reply = response.text().trim();
      
      logger.info('Reply generated successfully');
      return reply;
    } catch (error) {
      logger.error({ error }, 'Failed to generate reply');
      throw error;
    }
  }

  private buildReplyPrompt(emailContent: string, contextChunks: string[]): string {
    const context = contextChunks.join('\n\n');
    
    return `You are a helpful email assistant. Generate a professional and concise reply to the following email.

Context from our knowledge base:
${context}

Email to reply to:
${emailContent}

Generate a professional, friendly, and contextually appropriate reply. Keep it concise (2-3 paragraphs maximum).
Do not include subject line or signature. Just the body of the reply.`;
  }

  async batchCategorize(emails: Email[]): Promise<Map<string, AICategoryResponse>> {
    this.initialize();
    const results = new Map<string, AICategoryResponse>();
    
    // Process in batches to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      const promises = batch.map(email => 
        this.categorizeEmail(email)
          .then(result => ({ id: email.id, result }))
          .catch(error => {
            logger.error({ error, emailId: email.id }, 'Batch categorization failed');
            return {
              id: email.id,
              result: {
                category: 'Uncategorized' as AICategory,
                confidence: 0,
                reasoning: 'Error',
              },
            };
          })
      );

      const batchResults = await Promise.all(promises);
      batchResults.forEach(({ id, result }) => {
        results.set(id, result);
      });

      // Add delay between batches to avoid rate limits
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }
}

export default new AIService();
