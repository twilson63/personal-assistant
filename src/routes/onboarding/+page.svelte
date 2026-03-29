<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { user } from '$lib/stores/user';

  let currentStep = 1;
  let isConnected = false;
  let scanProgress = 0;
  let vipSenders = '';
  let newsletterHandling: 'keep' | 'archive' | 'delete' = 'archive';
  let confirmEmail = '';
  let isLoading = false;

  const steps = [
    { title: 'Connect Gmail', description: 'Link your Google account' },
    { title: 'Permissions', description: 'What we need access to' },
    { title: 'Preferences', description: 'Customize your experience' },
    { title: 'First Scan', description: 'Analyzing your inbox' },
    { title: 'All Done!', description: 'Start managing smarter' }
  ];

  function handleGoogleConnect() {
    isLoading = true;
    window.location.href = '/setup';
  }

  function handleNextStep() {
    if (currentStep < 5) {
      currentStep++;
    }
    if (currentStep === 4) {
      startScan();
    }
    if (currentStep === 5) {
      user.login({
        id: '1',
        email: confirmEmail || 'user@example.com',
        name: 'New User',
        trustLevel: 'low',
        emailsProcessed: 0,
        timeSavedMinutes: 0,
        accuracyScore: 0
      });
    }
  }

  function handlePrevStep() {
    if (currentStep > 1) {
      currentStep--;
    }
  }

  function startScan() {
    scanProgress = 0;
    const interval = setInterval(() => {
      scanProgress += Math.random() * 15;
      if (scanProgress >= 100) {
        scanProgress = 100;
        clearInterval(interval);
        setTimeout(() => {
          currentStep = 5;
        }, 500);
      }
    }, 200);
  }
</script>

<svelte:head>
  <title>Get Started - Mail Assistant</title>
</svelte:head>

<main class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
  <div class="w-full max-w-2xl">
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">
        Get Started with Mail Assistant
      </h1>
      <p class="text-slate-600 dark:text-slate-300">
        Set up your AI email assistant in just a few steps
      </p>
    </div>

    <div class="flex items-center justify-center gap-2 mb-8">
      {#each steps as step, index}
        <div class="flex items-center">
          <div 
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors"
            class:bg-blue-500={currentStep > index || currentStep === index + 1}
            class:text-white={currentStep > index || currentStep === index + 1}
            class:bg-slate-200={currentStep <= index && currentStep !== index + 1}
            class:text-slate-500={currentStep <= index && currentStep !== index + 1}
            class:dark:bg-slate-700={currentStep <= index && currentStep !== index + 1}
            class:dark:text-slate-400={currentStep <= index && currentStep !== index + 1}
          >
            {#if currentStep > index}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            {:else}
              {index + 1}
            {/if}
          </div>
          {#if index < steps.length - 1}
            <div 
              class="w-12 sm:w-16 h-1 mx-1"
              class:bg-blue-500={currentStep > index}
              class:bg-slate-200={currentStep <= index}
              class:dark:bg-slate-700={currentStep <= index}
            ></div>
          {/if}
        </div>
      {/each}
    </div>

    <div class="card">
      {#if currentStep === 1}
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            Connect Your Gmail
          </h2>
          <p class="text-slate-600 dark:text-slate-300 mb-8 max-w-md mx-auto">
            We use secure OAuth 2.0 authentication. Your password is never shared with us — you're logging in directly with Google.
          </p>
          <button 
            class="btn btn-primary btn-large w-full sm:w-auto"
            onclick={handleGoogleConnect}
            disabled={isLoading}
          >
            {#if isLoading}
              <svg class="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Connecting...
            {:else}
              <svg class="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.04v2.79C3.83 20.02 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.22H2.04C1.27 8.83 1 10.39 1 12s.27 3.17 1.04 4.78l4.8-1.69z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.83 3.76 2.04 7.22l4.8 1.69c.86-2.6 3.29-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            {/if}
          </button>
          <p class="text-xs text-slate-400 mt-4">
            By continuing, you agree to our <a href="/terms" class="underline hover:text-slate-600">Terms of Service</a> and <a href="/privacy" class="underline hover:text-slate-600">Privacy Policy</a>
          </p>
        </div>

      {:else if currentStep === 2}
        <div>
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-white mb-4 text-center">
            What We Need Access To
          </h2>
          <p class="text-slate-600 dark:text-slate-300 mb-6 text-center">
            We only request the minimum permissions needed to help manage your inbox
          </p>
          
          <div class="space-y-4">
            <div class="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
              <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-slate-900 dark:text-white">Read Emails</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300">
                  Required to analyze and categorize your inbox. We never modify emails without your explicit action.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
              <div class="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-slate-900 dark:text-white">No Password Access</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300">
                  We use OAuth 2.0 — you log in directly with Google and grant limited permissions.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
              <div class="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-slate-900 dark:text-white">Modify Emails</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300">
                  Only when you explicitly approve actions. AI suggestions require your confirmation.
                </p>
              </div>
            </div>
          </div>

          <div class="mt-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h4 class="font-medium text-amber-800 dark:text-amber-200">You're Always in Control</h4>
                <p class="text-sm text-amber-700 dark:text-amber-300">
                  At low trust levels, every action requires your approval. As the AI proves accurate, you can grant more autonomy.
                </p>
              </div>
            </div>
          </div>
        </div>

      {:else if currentStep === 3}
        <div>
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-white mb-4 text-center">
            Quick Preferences
          </h2>
          <p class="text-slate-600 dark:text-slate-300 mb-6 text-center">
            Help the AI learn your priorities faster
          </p>

          <div class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                VIP Senders (emails that are always important)
              </label>
              <textarea
                bind:value={vipSenders}
                class="input"
                rows={3}
                placeholder="e.g., boss@company.com, partner@email.com, mom@gmail.com"
              ></textarea>
              <p class="text-xs text-slate-400 mt-1">Separate emails with commas or new lines</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                How should we handle newsletters and promotions?
              </label>
              <div class="space-y-2">
                <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <input type="radio" bind:group={newsletterHandling} value="archive" class="w-4 h-4 text-blue-600" />
                  <div>
                    <span class="font-medium text-slate-900 dark:text-white">Archive automatically</span>
                    <p class="text-sm text-slate-500 dark:text-slate-400">Move to archive, accessible if needed</p>
                  </div>
                </label>
                <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <input type="radio" bind:group={newsletterHandling} value="keep" class="w-4 h-4 text-blue-600" />
                  <div>
                    <span class="font-medium text-slate-900 dark:text-white">Keep in inbox</span>
                    <p class="text-sm text-slate-500 dark:text-slate-400">Show in daily digest for review</p>
                  </div>
                </label>
                <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <input type="radio" bind:group={newsletterHandling} value="delete" class="w-4 h-4 text-blue-600" />
                  <div>
                    <span class="font-medium text-slate-900 dark:text-white">Delete automatically</span>
                    <p class="text-sm text-slate-500 dark:text-slate-400">Permanently remove clutter</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

      {:else if currentStep === 4}
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <svg class="w-8 h-8 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            Analyzing Your Inbox
          </h2>
          <p class="text-slate-600 dark:text-slate-300 mb-8">
            This may take a minute. We're learning your email patterns.
          </p>

          <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 mb-4 overflow-hidden">
            <div 
              class="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300 ease-out"
              style="width: {scanProgress}%"
            ></div>
          </div>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            {scanProgress < 20 ? 'Connecting to Gmail...' :
             scanProgress < 40 ? 'Fetching recent emails...' :
             scanProgress < 60 ? 'Analyzing email patterns...' :
             scanProgress < 80 ? 'Categorizing messages...' :
             'Almost done...'}
          </p>
        </div>

      {:else if currentStep === 5}
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            You're All Set!
          </h2>
          <p class="text-slate-600 dark:text-slate-300 mb-6">
            Your AI assistant is ready to help manage your inbox.
          </p>

          <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 mb-6">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <div class="text-left">
                <p class="text-sm text-emerald-700 dark:text-emerald-300">Daily summary scheduled for</p>
                <p class="font-medium text-emerald-800 dark:text-emerald-200">8:00 AM every morning</p>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              Confirm your email for notifications
            </label>
            <input
              type="email"
              bind:value={confirmEmail}
              class="input text-center"
              placeholder="your@email.com"
            />
          </div>
        </div>
      {/if}

      {#if currentStep !== 1 && currentStep !== 4}
        <div class="flex justify-between mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
          <button 
            class="btn btn-secondary"
            onclick={handlePrevStep}
            disabled={currentStep === 1}
          >
            Back
          </button>
          <button 
            class="btn btn-primary"
            onclick={handleNextStep}
          >
            {currentStep === 5 ? 'Go to Dashboard' : 'Continue'}
          </button>
        </div>
      {/if}

      {#if currentStep === 5}
        <div class="flex justify-center mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
          <button 
            class="btn btn-primary w-full sm:w-auto"
            onclick={() => goto('/dashboard')}
          >
            Go to Dashboard
          </button>
        </div>
      {/if}
    </div>
  </div>
</main>