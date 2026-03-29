<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/user';
  import TrustMeter from '$lib/components/TrustMeter.svelte';
  import CategoryBadge from '$lib/components/CategoryBadge.svelte';
  import type { EmailSummary } from '$lib/components/EmailCard.svelte';

  let stats = {
    emailsProcessed: 0,
    timeSavedMinutes: 0,
    accuracyScore: 0
  };

  let recentEmails: EmailSummary[] = [];

  const mockEmails: EmailSummary[] = [
    {
      id: '1',
      sender: 'Sarah Johnson',
      senderEmail: 'sarah@company.com',
      subject: 'Q4 Budget Review - Action Required',
      summary: 'The Q4 budget needs your approval by Friday. Key line items include marketing spend (+15%) and engineering tools subscription.',
      category: 'urgent',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      isRead: false,
      actionSuggested: 'reply'
    },
    {
      id: '2',
      sender: 'Tech Digest',
      senderEmail: 'digest@technews.com',
      subject: 'Your Weekly Tech Digest',
      summary: 'This week: AI breakthroughs, startup funding rounds, and new developer tools worth checking out.',
      category: 'normal',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      isRead: true
    },
    {
      id: '3',
      sender: 'Mike Chen',
      senderEmail: 'mike@partner.io',
      subject: 'Partnership Proposal Follow-up',
      summary: 'Following up on our discussion about the API integration. Timeline and technical requirements attached.',
      category: 'important',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      isRead: false,
      actionSuggested: 'archive'
    },
    {
      id: '4',
      sender: 'Promo Store',
      senderEmail: 'deals@promostore.com',
      subject: '50% Off Everything - 48 Hours Only!',
      summary: 'Massive sale event happening now. Limited time offers on electronics, home goods, and more.',
      category: 'low',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      isRead: true,
      actionSuggested: 'archive'
    }
  ];

  onMount(() => {
    stats = {
      emailsProcessed: 847,
      timeSavedMinutes: 320,
      accuracyScore: 97
    };
    recentEmails = mockEmails;
  });

  function formatTimeSaved(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  }
</script>

<svelte:head>
  <title>Dashboard - Mail Assistant</title>
</svelte:head>

<main class="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
  <div class="mb-8">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Welcome back{#$user.user}? {$user.user.name.split(' ')[0]}{/if}
        </h1>
        <p class="text-slate-600 dark:text-slate-300 mt-1">
          Here's what's happening with your inbox today
        </p>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-sm text-slate-500 dark:text-slate-400">Trust Level:</span>
        <TrustMeter level={$user.user?.trustLevel || 'low'} size="md" />
      </div>
    </div>
  </div>

  <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <div class="card">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-slate-500 dark:text-slate-400">Emails Processed</p>
          <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {stats.emailsProcessed.toLocaleString()}
          </p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
          <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-2">+24 today</p>
    </div>

    <div class="card">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-slate-500 dark:text-slate-400">Time Saved</p>
          <p class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatTimeSaved(stats.timeSavedMinutes)}
          </p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
          <svg class="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-2">~5 hrs this week</p>
    </div>

    <div class="card">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-slate-500 dark:text-slate-400">Accuracy Score</p>
          <p class="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">
            {stats.accuracyScore}%
          </p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
          <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-2">+2% from last week</p>
    </div>

    <div class="card">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-slate-500 dark:text-slate-400">Unread Urgent</p>
          <p class="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">
            {recentEmails.filter(e => e.category === 'urgent' && !e.isRead).length}
          </p>
        </div>
        <div class="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <svg class="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      </div>
      <p class="text-xs text-slate-400 mt-2">Needs attention</p>
    </div>
  </div>

  <div class="grid lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2">
      <div class="card">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white">
            Recent Emails
          </h2>
          <button class="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            View All
          </button>
        </div>
        
        <div class="space-y-4">
          {#each recentEmails as email}
            <article 
              class="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              class:border-l-4={email.category === 'urgent'}
              class:border-l-red-500={email.category === 'urgent'}
              class:border-l-amber-500={email.category === 'important'}
            >
              <div class="flex items-start gap-4">
                <div class="flex-shrink-0">
                  {#if email.avatar}
                    <img 
                      src={email.avatar} 
                      alt={email.sender}
                      class="w-10 h-10 rounded-full object-cover"
                    />
                  {:else}
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                      {email.sender.charAt(0)}
                    </div>
                  {/if}
                </div>
                
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2 mb-1">
                    <h3 
                      class="font-medium text-slate-900 dark:text-white truncate"
                      class:font-bold={!email.isRead}
                    >
                      {email.sender}
                    </h3>
                    <div class="flex items-center gap-2 flex-shrink-0">
                      <CategoryBadge category={email.category} />
                    </div>
                  </div>
                  
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300 truncate mb-1">
                    {email.subject}
                  </p>
                  
                  <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {email.summary}
                  </p>
                </div>
              </div>
            </article>
          {/each}
        </div>
      </div>
    </div>

    <div class="space-y-6">
      <div class="card">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div class="space-y-3">
          <button class="w-full btn btn-primary text-sm">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Sync Emails Now
          </button>
          <button class="w-full btn btn-secondary text-sm">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Train AI Better
          </button>
          <a href="/settings" class="w-full btn btn-secondary text-sm flex items-center justify-center">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </a>
        </div>
      </div>

      <div class="card bg-gradient-to-br from-blue-500 to-purple-600 border-0">
        <h3 class="text-lg font-semibold text-white mb-2">
          Increase Trust Level
        </h3>
        <p class="text-white/80 text-sm mb-4">
          Complete more training sessions to unlock full AI autonomy
        </p>
        <div class="flex items-center gap-2">
          <span class="text-white/60 text-sm">Progress:</span>
          <TrustMeter level={$user.user?.trustLevel || 'low'} size="md" />
        </div>
      </div>
    </div>
  </div>
</main>

<style>
  .line-clamp-1 {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>