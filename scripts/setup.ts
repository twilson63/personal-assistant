#!/usr/bin/env bun

async function main() {
  console.log('\n🔧 Personal Assistant - Quick Setup\n');
  
  const missing: string[] = [];
  
  const envVars = [
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'SCOUT_API_KEY',
    'SCOUT_ORG_ID',
    'RESEND_API_KEY',
    'SESSION_SECRET',
    'JWT_SECRET',
  ];
  
  for (const var_ of envVars) {
    if (!process.env[var_] || process.env[var_]?.startsWith('your_')) {
      missing.push(var_);
    }
  }
  
  const envPath = '.env';
  const fs = await import('fs');
  
  try {
    await fs.promises.access(envPath);
    console.log('✅ .env file exists');
  } catch {
    console.log('⚠️  .env file not found - copying from .env.example');
    await fs.promises.copyFile('.env.example', '.env');
    console.log('✅ Created .env file from template');
  }
  
  console.log('\n📋 Environment Check:\n');
  
  if (missing.length > 0) {
    console.log('❌ Missing environment variables:');
    for (const var_ of missing) {
      console.log(`   - ${var_}`);
    }
    console.log('\n📝 Please edit your .env file and add the missing values.\n');
    console.log('Get credentials from:');
    console.log('  Google OAuth: https://console.cloud.google.com/apis/credentials');
    console.log('  ScoutOS: https://scoutos.live/dashboard');
    console.log('  Resend: https://resend.com/api-keys\n');
  } else {
    console.log('✅ All environment variables are set!\n');
  }
  
  console.log('📦 Running dependency check...\n');
  
  try {
    const packageJson = await import('./package.json');
    console.log(`Project: ${packageJson.name} v${packageJson.version}`);
  } catch {
    console.log('Run `bun install` to install dependencies');
  }
  
  console.log('\n🚀 Next steps:');
  console.log('  1. Edit .env with your credentials');
  console.log('  2. Run: bun install');
  console.log('  3. Run: bun run dev');
  console.log('  4. Open: http://localhost:5173\n');
}

main().catch(console.error);