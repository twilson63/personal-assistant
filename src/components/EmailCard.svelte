<script lang="ts">
  import CategoryBadge from './CategoryBadge.svelte';
  
  export interface EmailSummary {
    id: string;
    sender: string;
    senderEmail: string;
    avatar?: string;
    subject: string;
    summary: string;
    category: 'urgent' | 'important' | 'normal' | 'low';
    timestamp: Date;
    isRead: boolean;
    actionSuggested?: 'archive' | 'reply' | 'mark_read' | null;
  }
  
  export let email: EmailSummary;
  
  const categoryLabels: Record<string, string> = {
    urgent: 'Urgent',
    important: 'Important',
    normal: 'Normal',
    low: 'Low Priority'
  };
  
  $: timeAgo = getTimeAgo(email.timestamp);
  
  function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }
</script>

<article 
  class="card transition-all duration-200 hover:shadow-xl cursor-pointer"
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
          class="w-12 h-12 rounded-full object-cover"
        />
      {:else}
        <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-lg">
          {email.sender.charAt(0).toUpperCase()}
        </div>
      {/if}
    </div>
    
    <div class="flex-1 min-w-0">
      <div class="flex items-start justify-between gap-2 mb-1">
        <div class="flex-1 min-w-0">
          <h3 
            class="font-semibold text-slate-900 dark:text-slate-100 truncate"
            class:font-bold={!email.isRead}
          >
            {email.sender}
          </h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">{email.senderEmail}</p>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <CategoryBadge category={email.category} />
          <span class="text-xs text-slate-400 dark:text-slate-500">{timeAgo}</span>
        </div>
      </div>
      
      <h4 
        class="font-medium text-slate-800 dark:text-slate-200 mb-2 truncate"
        class:font-bold={!email.isRead}
      >
        {email.subject}
      </h4>
      
      <p class="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
        {email.summary}
      </p>
      
      {#if email.actionSuggested}
        <div class="flex items-center gap-2 mt-4">
          {#if email.actionSuggested === 'archive'}
            <button 
              class="btn btn-secondary text-sm py-2 px-4"
              on:click|stopPropagation
            >
              Archive
            </button>
          {:else if email.actionSuggested === 'reply'}
            <button 
              class="btn btn-primary text-sm py-2 px-4"
              on:click|stopPropagation
            >
              Reply
            </button>
          {:else if email.actionSuggested === 'mark_read'}
            <button 
              class="btn btn-secondary text-sm py-2 px-4"
              on:click|stopPropagation
            >
              Mark as Read
            </button>
          {/if}
          <button 
            class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 py-2"
            on:click|stopPropagation
          >
            View Details
          </button>
        </div>
      {/if}
    </div>
  </div>
</article>

<style>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>