<script lang="ts">
  import { goTab, router } from '../lib/router.svelte'
  import Icon from './Icon.svelte'

  const tabs = [
    { path: '', name: 'home', icon: 'home', label: 'Home' },
    { path: 'month', name: 'month', icon: 'month', label: 'Month' },
    { path: 'entries', name: 'entries', icon: 'list', label: 'Entries' },
    { path: 'settings', name: 'settings', icon: 'settings', label: 'Settings' },
  ] as const
</script>

<nav aria-label="Main" class="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
  <div class="mx-auto grid max-w-[440px] grid-cols-4">
    {#each tabs as tab (tab.name)}
      {@const current = router.route.name === tab.name}
      <button type="button" aria-current={current ? 'page' : undefined} onclick={() => { if (!current) goTab(tab.path) }}
        class="flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold -outline-offset-3 {current ? 'text-link' : 'text-soft'}">
        <Icon name={tab.icon} size={24} />{tab.label}
      </button>
    {/each}
  </div>
</nav>
