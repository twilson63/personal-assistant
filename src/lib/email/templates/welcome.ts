import type { User } from '../types';
import { createActionToken } from '../action-tokens';
import { env } from '$env/dynamic/private';

const APP_URL = env.APP_URL || 'http://localhost:5173';
const APP_NAME = env.APP_NAME || 'PAA';

interface WelcomeEmailData {
  userName?: string;
  userEmail: string;
  features: string[];
  nextSteps?: string[];
}

function getStyles(): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
      <style>
        @media screen and (max-width: 600px) {
          .container { width: 100% !important; padding: 16px !important; }
          .feature-list { padding: 12px !important; }
          .feature-item { padding: 12px !important; }
          .steps-list { padding: 12px !important; }
        }
      </style>
    </head>
  `;
}

function renderFeatures(features: string[]): string {
  return features.map((feature, index) => `
    <li style="margin-bottom: 12px; display: flex; gap: 12px;">
      <span style="flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; 
                   background-color: #10b981; color: white; display: flex; 
                   align-items: center; justify-content: center; font-weight: 600; font-size: 12px;">
        ${index + 1}
      </span>
      <span style="color: #374151; font-size: 14px; line-height: 1.5;">${feature}</span>
    </li>
  `).join('');
}

function renderNextSteps(steps: string[]): string {
  if (steps.length === 0) return '';
  
  return `
    <div style="margin-top: 32px;">
      <h2 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: #111827;">
        What's Next?
      </h2>
      <ol style="margin: 0; padding-left: 20px;">
        ${steps.map(step => `
          <li style="margin-bottom: 8px; color: #374151; font-size: 14px; line-height: 1.5;">
            ${step}
          </li>
        `).join('')}
      </ol>
    </div>
  `;
}

export function renderWelcomeEmail(data: WelcomeEmailData, userId: string): string {
  const greeting = data.userName 
    ? `Hi ${data.userName},` 
    : `Welcome!`;
    
  const onboardingUrl = `${APP_URL}/onboarding?token=${createActionToken(userId, 'welcome', 'onboard')}`;
  const dashboardUrl = `${APP_URL}/dashboard`;
  
  const defaultFeatures = [
    '<strong>Smart Inbox Management</strong> - AI automatically categorizes your emails',
    '<strong>Newsletter Summaries</strong> - Get weekly digest of your newsletters',
    '<strong>Prompt Automation</strong> - Save time with intelligent replies',
    '<strong>Privacy Control</strong> - You decide what\'s shared and what\'s not',
  ];
  
  const featuresToUse = data.features.length > 0 ? data.features : defaultFeatures;
  
  const defaultNextSteps = [
    'Complete your onboarding to personalize your experience',
    'Connect your Gmail account to start managing emails',
    'Set your preferences for daily summaries',
    'Explore the dashboard to see your first insights',
  ];
  
  const nextStepsToUse = data.nextSteps && data.nextSteps.length > 0 ? data.nextSteps : defaultNextSteps;
  
  return `
    ${getStyles()}
    <body style="margin: 0; padding: 0; background-color: #f3f4f6;">
      <div class="container" style="max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background-color: #ffffff; border-radius: 12px; padding: 32px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #111827;">
              Welcome to ${APP_NAME}!
            </h1>
          </div>
          
          <div style="margin-bottom: 24px;">
            <p style="margin: 0 0 16px 0; font-size: 16px; color: #374151; line-height: 1.6;">
              ${greeting}
            </p>
            <p style="margin: 0; font-size: 16px; color: #374151; line-height: 1.6;">
              Thanks for joining ${APP_NAME}. We're excited to help you take control of your inbox and save time.
            </p>
          </div>
          
          <div style="background-color: #f9fafb; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <h2 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: #111827;">
              What You Get
            </h2>
            <ol style="margin: 0; padding: 0; list-style: none;">
              ${renderFeatures(featuresToUse)}
            </ol>
          </div>
          
          ${renderNextSteps(nextStepsToUse)}
          
          <div style="margin: 32px 0;">
            <a href="${onboardingUrl}" 
               style="display: block; text-align: center; padding: 16px 32px; 
                      background-color: #3b82f6; color: white; text-decoration: none;
                      border-radius: 8px; font-weight: 600; font-size: 16px;">
              Get Started
            </a>
          </div>
          
          <div style="background-color: #fef3c7; border-radius: 8px; padding: 16px; margin-top: 24px;">
            <p style="margin: 0; font-size: 14px; color: #92400e; line-height: 1.5;">
              <strong>Pro tip:</strong> Connect your Gmail during onboarding to unlock all features and start saving time right away.
            </p>
          </div>
        </div>
        
        <div style="text-align: center; padding: 24px; color: #9ca3af; font-size: 12px;">
          <p style="margin: 0 0 8px 0;">
            ${APP_NAME} - Intelligent Email Management
          </p>
          <p style="margin: 0;">
            <a href="${APP_URL}/privacy" style="color: #6b7280; text-decoration: underline;">Privacy Policy</a>
            <span style="margin: 0 8px;">•</span>
            <a href="${APP_URL}/terms" style="color: #6b7280; text-decoration: underline;">Terms of Service</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function renderWelcomeEmailText(data: WelcomeEmailData): string {
  const greeting = data.userName 
    ? `Hi ${data.userName},` 
    : `Welcome!`;
    
  const defaultFeatures = [
    'Smart Inbox Management - AI automatically categorizes your emails',
    'Newsletter Summaries - Get weekly digest of your newsletters',
    'Prompt Automation - Save time with intelligent replies',
    'Privacy Control - You decide what\'s shared and what\'s not',
  ];
  
  const featuresToUse = data.features.length > 0 ? data.features : defaultFeatures;
  
  const lines: string[] = [
    `Welcome to ${APP_NAME}!`,
    '',
    greeting,
    '',
    `Thanks for joining ${APP_NAME}. We're excited to help you take control of your inbox and save time.`,
    '',
    `What You Get:`,
    ...featuresToUse.map((f, i) => `  ${i + 1}. ${f.replace(/<[^>]*>/g, '')}`),
    '',
    `Get Started: ${APP_URL}/onboarding`,
    '',
    '',
    `${APP_NAME} - Intelligent Email Management`,
    `${APP_URL}/privacy | ${APP_URL}/terms`,
  ];
  
  return lines.join('\n');
}

export { type WelcomeEmailData };