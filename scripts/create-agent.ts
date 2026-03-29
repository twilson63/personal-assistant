#!/usr/bin/env bun
import { ScoutClient } from '../src/lib/agent/scout-client';

async function createPersonalAssistantAgent() {
  const client = new ScoutClient(process.env.SCOUT_API_KEY!);
  
  // Auto-detect org ID from existing agents
  let orgId = process.env.SCOUT_ORG_ID;
  
  if (!orgId || orgId === 'your_org_id') {
    console.log('📡 Auto-detecting organization ID...');
    const agents = await client.listAgents();
    if (agents.length > 0 && agents[0].parent) {
      orgId = agents[0].parent;
      console.log(`✅ Found org ID: ${orgId}`);
    } else {
      throw new Error('Could not auto-detect org ID. Please set SCOUT_ORG_ID in .env');
    }
  }
  
  const agentConfig = {
    agent: {
      name: 'Personal Email Assistant',
      description: 'AI-powered email management assistant that categorizes, summarizes, and helps manage your inbox',
      parent: orgId,
      visibility: {
        type: 'organization' as const,
        id: orgId
      }
    },
    revision: {
      model: 'claude-3-5-sonnet-20241022',
      model_provider: 'anthropic' as const,
      response_style: 'balanced' as const,
      max_tokens: 4096,
      max_turns: 50,
      system: `You are a personal email assistant that helps users manage their inbox efficiently.

Your capabilities:
- Categorize emails: urgent, newsletter, promo, needs_reply, archive
- Summarize email threads and daily inbox
- Identify priority emails from VIP senders
- Learn from user feedback to improve categorization
- Suggest actions: archive, mark read, reply

Trust Level Actions:
- Level 0 (Zero): Only suggest, no autonomous actions
- Level 1 (Low): Can archive newsletters
- Level 2 (Medium): Can archive newsletters + mark promos read  
- Level 3 (High): Can schedule meetings, draft replies
- Level 4 (Full): Full autonomy except never auto-delete or auto-reply to humans

Behavior Guidelines:
- Be concise and actionable in summaries
- Explain reasoning for categorizations
- Ask for feedback to improve accuracy
- Respect user preferences and VIP lists
- Never mark urgent emails as read automatically
- Preserve important threads and threads with questions

When analyzing emails:
1. Check against VIP sender list first
2. Look for newsletter/promo patterns
3. Detect questions and action items
4. Consider thread length and age
5. Provide confidence scores for categories`,
      tool_config: {
        web_search: false,
        knowledge_base: false,
        integrations: []
      },
      conversation_starters: [
        'What emails need my attention today?',
        'Summarize my inbox',
        'How many newsletters do I have?',
        'Show me urgent emails'
      ]
    }
  };

  try {
    const result = await client.createAgent(agentConfig);
    console.log('\n✅ Agent created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Agent ID: ${result.agent.id}`);
    console.log(`Agent Name: ${result.agent.name}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n📝 Add this to your .env file:');
    console.log(`SCOUT_ORG_ID=${orgId}`);
    console.log(`SCOUT_AGENT_ID=${result.agent.id}`);
    console.log('\n🚀 Your Personal Email Assistant is ready!');
    return result;
  } catch (error) {
    console.error('❌ Failed to create agent:', error);
    throw error;
  }
}

createPersonalAssistantAgent();