export interface EmailAddress {
  name?: string;
  address: string;
}

export interface EmailAttachment {
  filename: string;
  contentType: string;
  size: number;
  contentId?: string;
}

export type AICategory = 
  | 'Interested' 
  | 'Meeting Booked' 
  | 'Not Interested' 
  | 'Spam' 
  | 'Out of Office' 
  | 'Uncategorized';

export interface Email {
  id: string;
  messageId: string;
  accountId: string;
  folder: string;
  subject: string;
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  date: Date;
  body?: string;
  bodyHtml?: string;
  bodyText?: string;
  headers?: Record<string, string>;
  attachments?: EmailAttachment[];
  aiCategory?: AICategory;
  aiCategorizedAt?: Date;
  isRead: boolean;
  isFlagged: boolean;
  uid: number;
  seq: number;
  size?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailAccount {
  id: string;
  email: string;
  imapHost: string;
  imapPort: number;
  imapUser: string;
  imapPassword: string;
  imapTls: boolean;
  isActive: boolean;
  lastSyncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchQuery {
  q?: string;
  accountId?: string;
  folder?: string;
  category?: AICategory;
  from?: number;
  size?: number;
  startDate?: Date;
  endDate?: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface AICategoryResponse {
  category: AICategory;
  confidence?: number;
  reasoning?: string;
}

export interface SuggestedReply {
  reply: string;
  context: string[];
  generatedAt: Date;
}

export interface WebhookPayload {
  emailId: string;
  subject: string;
  from: EmailAddress;
  category: AICategory;
  emailLink: string;
  timestamp: Date;
}

export interface QdrantDocument {
  id: string;
  text: string;
  metadata: Record<string, any>;
}

export interface RAGContext {
  chunks: string[];
  scores: number[];
}
