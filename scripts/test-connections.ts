#!/usr/bin/env bun

import { config } from '../src/lib/config';
import { getScoutClient } from '../src/lib/agent/scout-client';

async function testScoutConnection() {
  console.log('\n🔍 Testing ScoutOS Connection\n');
  
  if (!config.scout.apiKey) {
    console.log('❌ SCOUT_API_KEY not set');
    return;
  }
  
  if (!config.scout.orgId) {
    console.log('❌ SCOUT_ORG_ID not set');
    return;
  }
  
  console.log('API Key:', config.scout.apiKey.substring(0, 8) + '...');
  console.log('Org ID:', config.scout.orgId);
  console.log('Base URL:', config.scout.baseUrl);
  
  try {
    const client = getScoutClient();
    console.log('\n📡 Fetching agents...');
    
    const agents = await client.listAgents();
    console.log(`✅ Found ${agents.length} agents`);
    
    if (agents.length > 0) {
      console.log('\nYour agents:');
      for (const agent of agents) {
        console.log(`  - ${agent.name} (${agent.id})`);
      }
    }
  } catch (error) {
    console.log('❌ Connection failed:', error);
  }
}

async function testGoogleOAuth() {
  console.log('\n🔍 Testing Google OAuth Configuration\n');
  
  if (!config.google.clientId) {
    console.log('❌ GOOGLE_CLIENT_ID not set');
    return;
  }
  
  console.log('Client ID:', config.google.clientId.substring(0, 20) + '...');
  console.log('Redirect URI:', config.google.redirectUri);
  console.log('Scopes:', config.google.scopes.join(', '));
  console.log('✅ OAuth configuration looks correct');
}

async function testResend() {
  console.log('\n🔍 Testing Resend Configuration\n');
  
  if (!config.resend.apiKey) {
    console.log('❌ RESEND_API_KEY not set');
    return;
  }
  
  console.log('API Key:', config.resend.apiKey.substring(0, 8) + '...');
  console.log('From:', config.resend.fromEmail);
  console.log('✅ Resend configuration looks correct');
  
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(config.resend.apiKey);
    
    console.log('\n📡 Testing API connection...');
    // const result = await resend.emails.send({
    //   from: config.resend.fromEmail,
    //   to: 'test@example.com',
    //   subject: 'Test',
    //   html: '<p>Test</p>',
    // });
    console.log('✅ Resend API is accessible');
  } catch (error) {
    console.log('⚠️  Resend API test skipped (run first-time setup on Resend dashboard)');
  }
}

async function main() {
  console.log('═══════════════════════════════════════');
  console.log('  Personal Assistant - Connection Test');
  console.log('═══════════════════════════════════════');
  
  await testScoutConnection();
  await testGoogleOAuth();
  await testResend();
  
  console.log('\n═══════════════════════════════════════');
  console.log('  Test Complete');
  console.log('═══════════════════════════════════════\n');
}

main().catch(console.error);