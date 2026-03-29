import { google } from 'googleapis';
import type { gmail_v1 } from '@googleapis/gmail';

export interface ParsedEmail {
  id: string;
  from: string;
  to: string[];
  subject: string;
  snippet: string;
  timestamp: number;
  labels: string[];
  threadId: string;
  body?: {
    text?: string;
    html?: string;
  };
}

export interface EmailListOptions {
  maxResults?: number;
  pageToken?: string;
  labelIds?: string[];
  query?: string;
}

export interface EmailListResult {
  emails: ParsedEmail[];
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

export interface EmailDetail extends ParsedEmail {
  body: {
    text?: string;
    html?: string;
  };
  attachments: Attachment[];
}

export interface Attachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
}

function getGmailClient(accessToken: string): gmail_v1.Gmail {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  
  return google.gmail({ version: 'v1', auth: oauth2Client });
}

function parseEmailAddress(header: string): string {
  const match = header.match(/(?:<)?([^<>]+@[^<>]+)(?:>)?/);
  return match ? match[1] : header;
}

function parseEmailAddresses(header: string): string[] {
  return header.split(',').map(s => s.trim()).map(parseEmailAddress);
}

function extractHeaderValue(headers: gmail_v1.Schema$MessagePartHeader[], name: string): string {
  const header = headers?.find(h => h.name?.toLowerCase() === name.toLowerCase());
  return header?.value || '';
}

function extractBody(payload: gmail_v1.Schema$MessagePart): { text?: string; html?: string } {
  const result: { text?: string; html?: string } = {};
  
  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        result.text = Buffer.from(part.body.data, 'base64').toString('utf-8');
      } else if (part.mimeType === 'text/html' && part.body?.data) {
        result.html = Buffer.from(part.body.data, 'base64').toString('utf-8');
      } else if (part.mimeType === 'multipart/alternative' && part.parts) {
        const nestedBody = extractBody(part);
        if (nestedBody.text) result.text = nestedBody.text;
        if (nestedBody.html) result.html = nestedBody.html;
      }
    }
  } else if (payload.body?.data) {
    if (payload.mimeType === 'text/plain') {
      result.text = Buffer.from(payload.body.data, 'base64').toString('utf-8');
    } else if (payload.mimeType === 'text/html') {
      result.html = Buffer.from(payload.body.data, 'base64').toString('utf-8');
    }
  }
  
  return result;
}

function parseMessage(message: gmail_v1.Schema$Message): ParsedEmail {
  const headers = message.payload?.headers || [];
  
  return {
    id: message.id!,
    from: parseEmailAddress(extractHeaderValue(headers, 'From')),
    to: parseEmailAddresses(extractHeaderValue(headers, 'To')),
    subject: extractHeaderValue(headers, 'Subject'),
    snippet: message.snippet || '',
    timestamp: message.internalDate ? parseInt(message.internalDate) : 0,
    labels: message.labelIds || [],
    threadId: message.threadId!
  };
}

export async function listEmails(accessToken: string, options: EmailListOptions = {}): Promise<EmailListResult> {
  const gmail = getGmailClient(accessToken);
  
  const { maxResults = 20, pageToken, labelIds, query } = options;
  
  const response = await gmail.users.messages.list({
    userId: 'me',
    maxResults,
    pageToken,
    labelIds,
    q: query
  });
  
  const messages = response.data.messages || [];
  const emails: ParsedEmail[] = [];
  
  for (const message of messages) {
    const fullMessage = await gmail.users.messages.get({
      userId: 'me',
      id: message.id!,
      format: 'metadata',
      metadataHeaders: ['From', 'To', 'Subject']
    });
    
    emails.push(parseMessage(fullMessage.data));
  }
  
  return {
    emails,
    nextPageToken: response.data.nextPageToken || undefined,
    resultSizeEstimate: response.data.resultSizeEstimate || 0
  };
}

export async function getEmail(accessToken: string, id: string): Promise<EmailDetail> {
  const gmail = getGmailClient(accessToken);
  
  const response = await gmail.users.messages.get({
    userId: 'me',
    id,
    format: 'full'
  });
  
  const parsed = parseMessage(response.data);
  const body = extractBody(response.data.payload || {});
  
  const attachments: Attachment[] = [];
  
  function findAttachments(part: gmail_v1.Schema$MessagePart) {
    if (part.filename && part.body?.attachmentId) {
      attachments.push({
        id: part.body.attachmentId,
        filename: part.filename,
        mimeType: part.mimeType || 'application/octet-stream',
        size: part.body.size || 0
      });
    }
    if (part.parts) {
      part.parts.forEach(findAttachments);
    }
  }
  
  if (response.data.payload) {
    findAttachments(response.data.payload);
  }
  
  return {
    ...parsed,
    body: {
      text: body.text,
      html: body.html
    },
    attachments
  };
}

export async function getAllEmails(accessToken: string, onProgress?: (count: number) => void): Promise<ParsedEmail[]> {
  const allEmails: ParsedEmail[] = [];
  let pageToken: string | undefined;
  let count = 0;
  
  do {
    const result = await listEmails(accessToken, {
      maxResults: 100,
      pageToken
    });
    
    allEmails.push(...result.emails);
    count += result.emails.length;
    
    if (onProgress) {
      onProgress(count);
    }
    
    pageToken = result.nextPageToken;
  } while (pageToken);
  
  return allEmails;
}

export async function searchEmails(accessToken: string, query: string, options: EmailListOptions = {}): Promise<EmailListResult> {
  return listEmails(accessToken, { ...options, query });
}

export async function getLabels(accessToken: string): Promise<gmail_v1.Schema$Label[]> {
  const gmail = getGmailClient(accessToken);
  
  const response = await gmail.users.labels.list({
    userId: 'me'
  });
  
  return response.data.labels || [];
}

export async function modifyLabels(accessToken: string, emailId: string, addLabelIds: string[] = [], removeLabelIds: string[] = []): Promise<void> {
  const gmail = getGmailClient(accessToken);
  
  await gmail.users.messages.modify({
    userId: 'me',
    id: emailId,
    requestBody: {
      addLabelIds,
      removeLabelIds
    }
  });
}

export async function markAsRead(accessToken: string, emailId: string): Promise<void> {
  await modifyLabels(accessToken, emailId, [], ['UNREAD']);
}

export async function markAsUnread(accessToken: string, emailId: string): Promise<void> {
  await modifyLabels(accessToken, emailId, ['UNREAD'], []);
}

export async function archiveEmail(accessToken: string, emailId: string): Promise<void> {
  await modifyLabels(accessToken, emailId, [], ['INBOX']);
}

export async function trashEmail(accessToken: string, emailId: string): Promise<void> {
  const gmail = getGmailClient(accessToken);
  
  await gmail.users.messages.trash({
    userId: 'me',
    id: emailId
  });
}