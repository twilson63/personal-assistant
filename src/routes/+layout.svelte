<script lang="ts">
  import { user } from '$lib/stores/user';
  import '../app.css';

  $: isLoggedIn = $user.isAuthenticated;
</script>

<div class="min-h-full flex flex-col">
  <header class="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center gap-2">
          <a href="/" class="flex items-center gap-2 text-slate-900 dark:text-white hover:opacity-80 transition-opacity">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <span class="text-xl font-bold">Mail Assistant</span>
          </a>
        </div>
        
        <div class="hidden sm:flex items-center gap-6">
          {#if isLoggedIn}
            <a 
              href="/dashboard" 
              class="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
              class:text-blue-600={"dark:text-blue-400"}
            >
              Dashboard
            </a>
            <a 
              href="/settings" 
              class="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              Settings
            </a>
          {:else}
            <a 
              href="/#features" 
              class="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              Features
            </a>
            <a 
              href="/#how-it-works" 
              class="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              How It Works
            </a>
          {/if}
        </div>
        
        <div class="flex items-center gap-4">
          <button
            id="theme-toggle"
            type="button"
            class="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            <svg class="w-5 h-5 hidden dark:block" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fill-rule="evenodd" clip-rule="evenodd" />
            </svg>
            <svg class="w-5 h-5 block dark:hidden" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          </button>
          
          {#if isLoggedIn}
            <div class="flex items-center gap-3">
              {#if $user.picture}
                <img 
                  src={$user.picture} 
                  alt={$user.name}
                  class="w-8 h-8 rounded-full"
                />
              {/if}
              <span class="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-300">
                {$user.name}
              </span>
            </div>
          {:else}
            <a 
              href="/onboarding" 
              class="btn btn-primary text-sm py-2"
            >
              Get Started
            </a>
          {/if}
        </div>
      </div>
    </nav>
  </header>

  <main class="flex-1">
    <slot />
  </main>

  <footer class="bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="text-sm text-slate-600 dark:text-slate-400">
          © {new Date().getFullYear()} Mail Assistant. Your emails, smarter.
        </div>
        <div class="flex items-center gap-6">
          <a href="/privacy" class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
            Privacy Policy
          </a>
          <a href="/terms" class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
            Terms of Service
          </a>
        </div>
      </div>
    </div>
  </footer>
</div>

<script>
  const themeToggle = document.getElementById('theme-toggle');
  
  if (themeToggle && typeof window !== 'undefined') {
    if (localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
    
    themeToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
  }
</script>