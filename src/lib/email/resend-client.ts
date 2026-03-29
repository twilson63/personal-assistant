import { env } from '$env/dynamic/private';

const RESEND_API_KEY = env.RESEND_API_KEY;
const RESEND_API_URL = 'https://api.resend.com';

export interface EmailOptions {
  to: string | string[];
  from: string;
  subject: string;
  html: string;
  text?: string;
  headers?: Record<string, string>;
  tags?: Array<{ name: string; value: string }>;
}

export interface EmailResponse {
  id: string;
  from: string;
  to: string[];
  created_at: string;
}

export interface WebhookEvent {
  type: 'email.delivered' | 'email.opened' | 'email.clicked' | 'email.bounced' | 'email.complained';
  data: {
    email_id: string;
    from: string;
    to: string[];
    created_at: string;
    subject?: string;
    click?: {
      link: string;
      timestamp: string;
      url: string;
    };
    open?: {
      timestamp: string;
      user_agent: string;
    };
  };
}

class ResendClient {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || RESEND_API_KEY || '';
  }

  async send(options: EmailOptions): Promise<EmailResponse> {
    if (!this.apiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const response = await fetch(`${RESEND_API_URL}/emails`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: options.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        headers: options.headers,
        tags: options.tags,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Resend API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async sendBatch(optionsList: EmailOptions[]): Promise<EmailResponse[]> {
    const results = await Promise.all(
      optionsList.map(options => this.send(options))
    );
    return results;
  }

  async getEmail(emailId: string): Promise<EmailResponse> {
    if (!this.apiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const response = await fetch(`${RESEND_API_URL}/emails/${emailId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Resend API error: ${response.status} - ${error}`);
    }

    return response.json();
  }
}

export const resendClient = new ResendClient();
export { ResendClient };