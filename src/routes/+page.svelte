<script lang="ts">
  import { user } from '$lib/stores/user';
</script>

<svelte:head>
  <title>Mail Assistant - Your AI-Powered Email Manager</title>
  <meta name="description" content="Let AI manage your inbox. Get daily summaries, smart prioritization, and reclaim hours of your week." />
</svelte:head>

<main class="bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
  <section class="relative overflow-hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
      <div class="text-center">
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6">
          Your inbox, managed by<br />
          <span class="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            your personal AI
          </span>
        </h1>
        <p class="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10">
          Stop drowning in emails. Our AI reads, categorizes, and summarizes your inbox — 
          delivering only what matters, when it matters.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/onboarding" class="btn btn-primary btn-large">
            <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Connect Gmail
          </a>
          <a href="#how-it-works" class="btn btn-secondary btn-large">
            See How It Works
          </a>
        </div>
      </div>
      
      <div class="mt-16 relative">
        <div class="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl transform rotate-1"></div>
        <div class="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 bg-slate-100 dark:bg-slate-900 flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-red-500"></div>
            <div class="w-3 h-3 rounded-full bg-amber-500"></div>
            <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
          </div>
          <div class="p-6 space-y-4">
            <div class="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
              <div class="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">!</div>
              <div class="flex-1">
                <div class="font-semibold text-slate-900 dark:text-white">CEO@example.com</div>
                <div class="text-sm text-slate-600 dark:text-slate-300">Q4 Budget Approval Needed</div>
              </div>
              <span class="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 text-sm font-medium rounded-full">Urgent</span>
            </div>
            <div class="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
              <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">i</div>
              <div class="flex-1">
                <div class="font-semibold text-slate-900 dark:text-white">newsletter@tech.co</div>
                <div class="text-sm text-slate-600 dark:text-slate-300">Weekly digest ready</div>
              </div>
              <span class="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 text-sm font-medium rounded-full">News</span>
            </div>
            <div class="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl opacity-60">
              <div class="w-10 h-10 rounded-full bg-slate-400 flex items-center justify-center text-white font-bold">P</div>
              <div class="flex-1">
                <div class="font-semibold text-slate-900 dark:text-white">promo@store.com</div>
                <div class="text-sm text-slate-600 dark:text-slate-300">50% off sale — archived</div>
              </div>
              <span class="px-3 py-1 bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-300 text-sm font-medium rounded-full">Promo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="how-it-works" class="py-20 bg-white dark:bg-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
          How It Works
        </h2>
        <p class="text-lg text-slate-600 dark:text-slate-300">
          Three simple steps to inbox zero
        </p>
      </div>
      
      <div class="grid md:grid-cols-3 gap-8">
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
            1
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-3">
            Connect Gmail
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            Securely link your Google account with one click. We use OAuth 2.0 — your credentials never touch our servers.
          </p>
        </div>
        
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
            2
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-3">
            AI Analyzes
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            Our AI reads your emails, identifies urgent items, filters spam, and learns your preferences over time.
          </p>
        </div>
        
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold">
            3
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-3">
            Daily Summary
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            Get a concise morning digest with only what needs your attention. Respond directly from the summary.
          </p>
        </div>
      </div>
    </div>
  </section>

  <section id="features" class="py-20 bg-slate-50 dark:bg-slate-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
          Reclaim Your Time
        </h2>
        <p class="text-lg text-slate-600 dark:text-slate-300">
          Let AI handle the noise while you focus on what matters
        </p>
      </div>
      
      <div class="grid md:grid-cols-3 gap-8">
        <div class="card">
          <div class="w-12 h-12 mb-4 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <svg class="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Hours Saved Weekly
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            Users report saving 2-3 hours per week by letting AI filter and prioritize emails automatically.
          </p>
          <div class="mt-4 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            2-3 hrs/week
          </div>
        </div>
        
        <div class="card">
          <div class="w-12 h-12 mb-4 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            No Spam, Ever
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            Our AI filters out newsletters, promotions, and low-priority emails — only showing what truly matters.
          </p>
          <div class="mt-4 text-3xl font-bold text-blue-600 dark:text-blue-400">
            95% filtered
          </div>
        </div>
        
        <div class="card">
          <div class="w-12 h-12 mb-4 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Smart Prioritization
          </h3>
          <p class="text-slate-600 dark:text-slate-300">
            AI learns your VIPs and priorities — urgent emails from important contacts rise to the top.
          </p>
          <div class="mt-4 text-3xl font-bold text-purple-600 dark:text-purple-400">
            99% accuracy
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="py-20 bg-white dark:bg-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
          Trusted by Busy Professionals
        </h2>
        <p class="text-lg text-slate-600 dark:text-slate-300">
          Join thousands who've reclaimed their inbox
        </p>
      </div>
      
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
        <div>
          <div class="text-4xl sm:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">
            10,000+
          </div>
          <div class="text-slate-600 dark:text-slate-300">Active Users</div>
        </div>
        <div>
          <div class="text-4xl sm:text-5xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">
            2M+
          </div>
          <div class="text-slate-600 dark:text-slate-300">Emails Processed</div>
        </div>
        <div>
          <div class="text-4xl sm:text-5xl font-bold text-purple-600 dark:text-purple-400 mb-2">
            50,000+
          </div>
          <div class="text-slate-600 dark:text-slate-300">Hours Saved</div>
        </div>
        <div>
          <div class="text-4xl sm:text-5xl font-bold text-amber-600 dark:text-amber-400 mb-2">
            4.9/5
          </div>
          <div class="text-slate-600 dark:text-slate-300">User Rating</div>
        </div>
      </div>
    </div>
  </section>

  <section class="py-20 bg-gradient-to-r from-blue-500 to-purple-600">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <h2 class="text-3xl sm:text-4xl font-bold text-white mb-6">
        Ready to take back your inbox?
      </h2>
      <p class="text-xl text-white/90 mb-10">
        Start your free trial today. No credit card required.
      </p>
      <a href="/onboarding" class="inline-flex items-center justify-center px-8 py-4 text-xl font-medium rounded-xl bg-white text-blue-600 hover:bg-blue-50 transition-colors shadow-lg">
        <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        Connect Gmail Now
      </a>
    </div>
  </section>
</main>