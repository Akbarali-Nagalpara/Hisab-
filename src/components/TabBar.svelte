<script lang="ts">
  import { app } from '../lib/app.svelte'
  import { displayDate } from '../lib/dates'
  import { goTab, router } from '../lib/router.svelte'
  import Icon from './Icon.svelte'
  import Logo from './Logo.svelte'

  let { place }: { place: 'top' | 'bottom' } = $props()
  const tabs = [
    { path: '', name: 'home', icon: 'home', label: 'Home' },
    { path: 'month', name: 'month', icon: 'month', label: 'Month' },
    { path: 'entries', name: 'entries', icon: 'list', label: 'Entries' },
    { path: 'settings', name: 'settings', icon: 'settings', label: 'Settings' },
  ] as const
  const isCurrent = (name: string) => router.route.name === name
  const onTab = $derived(tabs.some(({ name }) => isCurrent(name)))
</script>

<!-- A computer gets the menu at the top of every screen; a phone gets it at the bottom of the main ones. -->
{#if place === 'top'}
  <header class="mx-auto hidden max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center px-8 pt-6 lg:grid">
    <Logo />
    <nav aria-label="Main" class="flex gap-1 rounded-full bg-card p-1.5">
      {#each tabs as tab (tab.name)}
        <button type="button" aria-current={isCurrent(tab.name) ? 'page' : undefined} onclick={() => { if (!isCurrent(tab.name)) goTab(tab.path) }}
          class="min-h-11 rounded-full px-5 font-semibold transition-colors duration-150 {isCurrent(tab.name) ? 'bg-accent text-white' : 'text-soft hover:bg-tint'}">{tab.label}</button>
      {/each}
    </nav>
    <p class="text-right font-semibold text-soft">{displayDate(app.today, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </header>
{:else if onTab}
  <nav aria-label="Main" class="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
    <div class="mx-auto grid max-w-[560px] grid-cols-4">
      {#each tabs as tab (tab.name)}
        <button type="button" aria-current={isCurrent(tab.name) ? 'page' : undefined} onclick={() => { if (!isCurrent(tab.name)) goTab(tab.path) }}
          class="flex min-h-17 flex-col items-center justify-center gap-1 text-xs font-semibold -outline-offset-3 {isCurrent(tab.name) ? 'text-accent' : 'text-soft'}">
          <Icon name={tab.icon} size={22} />{tab.label}
        </button>
      {/each}
    </div>
  </nav>
{/if}
