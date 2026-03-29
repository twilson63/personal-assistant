<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { user } from '$lib/stores/user';

  let status = 'connecting';
  let errorMessage = '';
  let progress = 0;

  onMount(async () => {
    status = 'connecting';
    progress = 10;

    await new Promise(r => setTimeout(r, 500));
    status = 'verifying';
    progress = 30;

    await new Promise(r => setTimeout(r, 500));
    status = 'syncing';
    progress = 60;

    await new Promise(r => setTimeout(r, 500));
    status = 'complete';
    progress = 100;

    user.login({
      id: '123',
      email: 'user@example.com',
      name: 'New User',
      picture: undefined,
      trustLevel: 'low',
      emailsProcessed: 0,
      timeSavedMinutes: 0,
      accuracyScore: 0
    });

    await new Promise(r => setTimeout(r, 500));

    // Check for onboarding step to redirect to preferences
    const urlParams = new URLSearchParams(window.location.search);
    const needsOnboarding = urlParams.get('onboarding') === 'true';

    if (needsOnboarding) {
      goto('/onboarding?step=3');
    } else {
      goto('/dashboard');
    }
  });

  const statusMessages: Record<string, string> = {
    connecting: 'Connecting to Google...',
    verifying: 'Verifying permissions...',
    syncing: 'Syncing account data...',
    complete: 'Setup complete!'
  };
</script>

<svelte:head>
  <title>Setting Up... - Mail Assistant</title>
</svelte:head>

<main class="min-h-[80vh] flex items-center justify-center py-12 px-4">
  <div class="text-center max-w-md">
    {#if status !== 'error'}
      <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        {#if status === 'complete'}
          <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        {:else}
          <svg class="w-10 h-10 text-white animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        {/if}
      </div>

      <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">
        {statusMessages[status]}
      </h1>
      <p class="text-slate-600 dark:text-slate-300 mb-8">
        {status === 'complete' 
          ? 'Redirecting you now...' 
          : 'Please wait while we set up your account'}
      </p>

      <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
        <div 
          class="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500 ease-out"
          style="width: {progress}%"
        ></div>
      </div>
    {:else}
      <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
        <svg class="w-10 h-10 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">
        Setup Failed
      </h1>
      <p class="text-slate-600 dark:text-slate-300 mb-4">
        {errorMessage || 'Something went wrong during setup'}
      </p>
      <a href="/onboarding" class="btn btn-primary">
        Try Again
      </a>
    {/if}
  </div>
</main>