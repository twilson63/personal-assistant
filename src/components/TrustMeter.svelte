<script lang="ts">
  import type { TrustLevel } from '$lib/stores/user';
  
  export let level: TrustLevel = 'low';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  
  const levelValues: Record<TrustLevel, number> = {
    low: 1,
    medium: 2,
    high: 3,
    full: 5
  };
  
  const maxDots = 5;
  
  $: filledDots = levelValues[level];
  $: emptyDots = maxDots - filledDots;
  
  const sizeClasses: Record<string, string> = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };
  
  const dotClasses: Record<string, string> = {
    sm: 'gap-1',
    md: 'gap-1.5',
    lg: 'gap-2'
  };
  
  const levelColors: Record<TrustLevel, { filled: string; empty: string }> = {
    low: { filled: 'bg-red-500', empty: 'bg-slate-200 dark:bg-slate-700' },
    medium: { filled: 'bg-amber-500', empty: 'bg-slate-200 dark:bg-slate-700' },
    high: { filled: 'bg-emerald-500', empty: 'bg-slate-200 dark:bg-slate-700' },
    full: { filled: 'bg-blue-500', empty: 'bg-slate-200 dark:bg-slate-700' }
  };
</script>

<div class="flex items-center {dotClasses[size]}" aria-label="Trust level: {level}">
  {#each Array(filledDots) as _}
    <span class="trust-dot {sizeClasses[size]} {levelColors[level].filled}"></span>
  {/each}
  {#each Array(emptyDots) as _}
    <span class="trust-dot {sizeClasses[size]} {levelColors[level].empty}"></span>
  {/each}
</div>

<style>
  .trust-dot {
    border-radius: 50%;
    transition: background-color 0.3s ease;
  }
</style>