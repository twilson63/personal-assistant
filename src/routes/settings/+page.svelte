<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/user';
  import type { TrustLevel } from '$lib/stores/user';

  let vipSenders = '';
  let newsletterHandling: 'keep' | 'archive' | 'delete' = 'archive';
  let digestTime = '08:00';
  let digestFormat: 'email' | 'push' | 'both' = 'email';

  let settings = {
    vipSenders: [] as string[],
    newsletterHandling: 'archive' as 'keep' | 'archive' | 'delete',
    digestTime: '08:00',
    digestFormat: 'email' as 'email' | 'push' | 'both',
    autoActions: false,
    replyDrafts: true,
    smartUnsubscribe: true
  };

  onMount(() => {
    if ($user.user) {
      settings.vipSenders = $user.user.vipSenders || [];
    }
  });

  function addVipSender() {
    const email = vipSenders.trim();
    if (email && !settings.vipSenders.includes(email)) {
      settings.vipSenders = [...settings.vipSenders, email];
      vipSenders = '';
    }
  }

  function removeVipSender(email: string) {
    settings.vipSenders = settings.vipSenders.filter(e => e !== email);
  }

  function handleDisconnect() {
    if (confirm('Are you sure you want to disconnect your Gmail account? This will remove all your data.')) {
      user.logout();
      window.location.href = '/';
    }
  }
</script>

<svelte:head>
  <title>Settings - Mail Assistant</title>
</svelte:head>

<main class="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
  <div class="mb-8">
    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
      Settings
    </h1>
    <p class="text-slate-600 dark:text-slate-300 mt-1">
      Manage your preferences and connected accounts
    </p>
  </div>

  <div class="space-y-8">
    <section class="card">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        Connected Account
      </h2>
      
      {#if $user.user}
        <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {$user.user.name.charAt(0)}
            </div>
            <div>
              <p class="font-medium text-slate-900 dark:text-white">{$user.user.name}</p>
              <p class="text-sm text-slate-500 dark:text-slate-400">{$user.user.email}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
              Connected
            </span>
          </div>
        </div>
        <button 
          class="text-sm text-red-600 dark:text-red-400 hover:underline mt-4"
          onclick={handleDisconnect}
        >
          Disconnect Account
        </button>
      {:else}
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
          <p class="text-slate-600 dark:text-slate-300">No account connected</p>
          <a href="/onboarding" class="btn btn-primary text-sm mt-4">
            Connect Gmail
          </a>
        </div>
      {/if}
    </section>

    <section class="card">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        VIP Senders
      </h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 mb-4">
        Emails from these addresses are always marked as important
      </p>

      <div class="flex gap-2 mb-4">
        <input
          type="email"
          bind:value={vipSenders}
          class="input flex-1"
          placeholder="Enter email address"
          on:keypress={(e) => e.key === 'Enter' && addVipSender()}
        />
        <button 
          class="btn btn-secondary"
          onclick={addVipSender}
          disabled={!vipSenders.trim()}
        >
          Add
        </button>
      </div>

      {#if settings.vipSenders.length > 0}
        <div class="flex flex-wrap gap-2">
          {#each settings.vipSenders as email}
            <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200 text-sm">
              {email}
              <button 
                class="hover:text-blue-600 dark:hover:text-blue-400"
                onclick={() => removeVipSender(email)}
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          {/each}
        </div>
      {:else}
        <p class="text-sm text-slate-400 dark:text-slate-500">
          No VIP senders added yet
        </p>
      {/if}
    </section>

    <section class="card">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        Newsletter & Promotion Handling
      </h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 mb-4">
        How should the AI handle newsletters and promotional emails?
      </p>

      <div class="space-y-2">
        <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
          <input type="radio" bind:group={settings.newsletterHandling} value="archive" class="w-4 h-4 text-blue-600" />
          <div>
            <span class="font-medium text-slate-900 dark:text-white">Archive automatically</span>
            <p class="text-sm text-slate-500 dark:text-slate-400">Move to archive, accessible if needed</p>
          </div>
        </label>
        <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
          <input type="radio" bind:group={settings.newsletterHandling} value="keep" class="w-4 h-4 text-blue-600" />
          <div>
            <span class="font-medium text-slate-900 dark:text-white">Keep in inbox</span>
            <p class="text-sm text-slate-500 dark:text-slate-400">Show in daily digest for review</p>
          </div>
        </label>
        <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
          <input type="radio" bind:group={settings.newsletterHandling} value="delete" class="w-4 h-4 text-blue-600" />
          <div>
            <span class="font-medium text-slate-900 dark:text-white">Delete automatically</span>
            <p class="text-sm text-slate-500 dark:text-slate-400">Permanently remove clutter</p>
          </div>
        </label>
      </div>
    </section>

    <section class="card">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        Daily Digest
      </h2>

      <div class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
            Digest Time
          </label>
          <input
            type="time"
            bind:value={settings.digestTime}
            class="input w-auto"
          />
          <p class="text-xs text-slate-400 mt-1">
            When you want to receive your daily email summary
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
            Notification Method
          </label>
          <div class="space-y-2">
            <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <input type="radio" bind:group={settings.digestFormat} value="email" class="w-4 h-4 text-blue-600" />
              <div>
                <span class="font-medium text-slate-900 dark:text-white">Email only</span>
                <p class="text-sm text-slate-500 dark:text-slate-400">Receive digest via email</p>
              </div>
            </label>
            <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <input type="radio" bind:group={settings.digestFormat} value="push" class="w-4 h-4 text-blue-600" />
              <div>
                <span class="font-medium text-slate-900 dark:text-white">Push notifications</span>
                <p class="text-sm text-slate-500 dark:text-slate-400">Get notified in browser</p>
              </div>
            </label>
            <label class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <input type="radio" bind:group={settings.digestFormat} value="both" class="w-4 h-4 text-blue-600" />
              <div>
                <span class="font-medium text-slate-900 dark:text-white">Both</span>
                <p class="text-sm text-slate-500 dark:text-slate-400">Email and push notifications</p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
        AI Behavior
      </h2>

      <div class="space-y-4">
        <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
          <div>
            <h3 class="font-medium text-slate-900 dark:text-white">Auto-actions</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Let AI take actions without confirmation (trust level must be high)
            </p>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" bind:checked={settings.autoActions} class="sr-only peer" />
            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-500 peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
          <div>
            <h3 class="font-medium text-slate-900 dark:text-white">Draft Replies</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              AI drafts reply suggestions for your review
            </p>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" bind:checked={settings.replyDrafts} class="sr-only peer" />
            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-500 peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50">
          <div>
            <h3 class="font-medium text-slate-900 dark:text-white">Smart Unsubscribe</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Automatically detect and offer to unsubscribe from newsletters
            </p>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" bind:checked={settings.smartUnsubscribe} class="sr-only peer" />
            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-500 peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </section>

    <div class="flex justify-end gap-4">
      <a href="/dashboard" class="btn btn-secondary">
        Cancel
      </a>
      <button class="btn btn-primary">
        Save Settings
      </button>
    </div>
  </div>
</main>