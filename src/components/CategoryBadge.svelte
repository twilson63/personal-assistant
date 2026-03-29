<script lang="ts">
  export let category: 'urgent' | 'important' | 'normal' | 'low' = 'normal';
  export let label: string = '';
  
  const categoryClasses: Record<string, string> = {
    urgent: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    important: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100',
    normal: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
  };
  
  const defaultLabels: Record<string, string> = {
    urgent: 'Urgent',
    important: 'Important',
    normal: 'Normal',
    low: 'Low Priority'
  };
  
  $: displayLabel = label || defaultLabels[category];
  $: classes = categoryClasses[category];
</script>

<span class="badge {classes}">
  {displayLabel}
</span>

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.025em;
  }
</style>