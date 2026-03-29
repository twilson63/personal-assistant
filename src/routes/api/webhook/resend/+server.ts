import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { scoutos } from '$lib/auth/google';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const signature = request.headers.get('svix-signature') || 
                      request.headers.get('resend-signature');
    
    if (!signature) {
      console.warn('Missing webhook signature');
    }
    
    const body = await request.json();
    const { type, data } = body;
    
    switch (type) {
      case 'email.opened':
        await handleEmailOpened(data);
        break;
        
      case 'email.clicked':
        await handleEmailClicked(data);
        break;
        
      case 'email.delivered':
        await handleEmailDelivered(data);
        break;
        
      case 'email.bounced':
        await handleEmailBounced(data);
        break;
        
      case 'email.complained':
        await handleEmailComplaint(data);
        break;
        
      default:
        console.log('Unknown webhook type:', type);
    }
    
    return json({ received: true });
    
  } catch (error) {
    console.error('Resend webhook error:', error);
    return json({ received: true });
  }
};

async function handleEmailOpened(data: {
  email_id?: string;
  user_id?: string;
  sent_to?: string;
  timestamp?: string;
}): Promise<void> {
  const { email_id, user_id, sent_to, timestamp } = data;
  
  if (!user_id) {
    return;
  }
  
  const openKey = `email_opens_${sent_to || 'unknown'}`;
  const opens = await scoutos.get(user_id, openKey) as Array<{
    emailId: string;
    timestamp: number;
  }> || [];
  
  if (email_id) {
    opens.push({
      emailId: email_id,
      timestamp: timestamp ? new Date(timestamp).getTime() : Date.now()
    });
    
    await scoutos.set(user_id, openKey, opens.slice(-100));
  }
  
  const engagementKey = 'engagement_metrics';
  const metrics = await scoutos.get(user_id, engagementKey) as Record<string, unknown> || {};
  
  metrics.total_opens = ((metrics.total_opens as number) || 0) + 1;
  
  await scoutos.set(user_id, engagementKey, metrics);
}

async function handleEmailClicked(data: {
  email_id?: string;
  user_id?: string;
  url?: string;
  sent_to?: string;
  timestamp?: string;
}): Promise<void> {
  const { email_id, user_id, url, sent_to, timestamp } = data;
  
  if (!user_id) {
    return;
  }
  
  const clickKey = `email_clicks_${sent_to || 'unknown'}`;
  const clicks = await scoutos.get(user_id, clickKey) as Array<{
    emailId: string;
    url: string;
    timestamp: number;
  }> || [];
  
  if (email_id && url) {
    clicks.push({
      emailId: email_id,
      url,
      timestamp: timestamp ? new Date(timestamp).getTime() : Date.now()
    });
    
    await scoutos.set(user_id, clickKey, clicks.slice(-50));
  }
  
  const engagementKey = 'engagement_metrics';
  const metrics = await scoutos.get(user_id, engagementKey) as Record<string, unknown> || {};
  
  metrics.total_clicks = ((metrics.total_clicks as number) || 0) + 1;
  
  if (url) {
    const clickedUrls = (metrics.clicked_urls as Record<string, number>) || {};
    clickedUrls[url] = (clickedUrls[url] || 0) + 1;
    metrics.clicked_urls = clickedUrls;
  }
  
  await scoutos.set(user_id, engagementKey, metrics);
}

async function handleEmailDelivered(data: {
  email_id?: string;
  user_id?: string;
  sent_to?: string;
}): Promise<void> {
  const { email_id, user_id, sent_to } = data;
  
  if (!user_id || !email_id) {
    return;
  }
  
  const deliveryKey = `email_delivered_${email_id}`;
  await scoutos.set(user_id, deliveryKey, {
    deliveredAt: Date.now(),
    recipient: sent_to
  });
}

async function handleEmailBounced(data: {
  email_id?: string;
  user_id?: string;
  bounced_to?: string;
  reason?: string;
}): Promise<void> {
  const { user_id, bounced_to, reason } = data;
  
  if (!user_id) {
    return;
  }
  
  const bounceKey = 'email_bounces';
  const bounces = await scoutos.get(user_id, bounceKey) as Array<{
    email: string;
    reason: string;
    timestamp: number;
  }> || [];
  
  if (bounced_to) {
    bounces.push({
      email: bounced_to,
      reason: reason || 'unknown',
      timestamp: Date.now()
    });
    
    await scoutos.set(user_id, bounceKey, bounces.slice(-20));
  }
  
  await scoutos.set(user_id, 'has_bouncing_email', true);
}

async function handleEmailComplaint(data: {
  email_id?: string;
  user_id?: string;
  complained_from?: string;
}): Promise<void> {
  const { user_id, complained_from } = data;
  
  if (!user_id) {
    return;
  }
  
  const complaintKey = 'email_complaints';
  const complaints = await scoutos.get(user_id, complaintKey) as Array<{
    email: string;
    timestamp: number;
  }> || [];
  
  if (complained_from) {
    complaints.push({
      email: complained_from,
      timestamp: Date.now()
    });
    
    await scoutos.set(user_id, complaintKey, complaints);
  }
  
  await scoutos.set(user_id, 'has_complaint', true);
}