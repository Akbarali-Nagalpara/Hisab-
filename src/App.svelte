<script lang="ts">
  import { onMount } from 'svelte'
  import TabBar from './components/TabBar.svelte'
  import Toast from './components/Toast.svelte'
  import { app, start } from './lib/app.svelte'
  import { router } from './lib/router.svelte'
  import { requestPersistence } from './lib/storage'
  import Entries from './screens/Entries.svelte'
  import EntryForm from './screens/EntryForm.svelte'
  import Home from './screens/Home.svelte'
  import Match from './screens/Match.svelte'
  import Month from './screens/Month.svelte'
  import Settings from './screens/Settings.svelte'
  import Setup from './screens/Setup.svelte'

  onMount(start)

  const ready = $derived(Boolean(app.settings))
  $effect(() => { if (ready) requestPersistence() })
</script>

<div class="mx-auto min-h-dvh max-w-[440px] overflow-x-clip">
  {#if app.loadFailed}
    <main class="px-4 pt-16">
      <h1 class="text-xl font-semibold">Your entries could not be opened</h1>
      <p class="mt-2 mb-5">Nothing has been deleted. Close other tabs with this app, make sure you are not in private browsing, and try again.</p>
      <button type="button" class="btn btn-main w-full" onclick={() => location.reload()}>Try again</button>
    </main>
  {:else if app.ledger && !app.settings}
    <Setup />
  {:else if app.ledger}
    {#key router.key}
      <div class={router.key === 0 || router.tab ? '' : router.back ? 'screen-back' : 'screen-forward'}>
        {#if router.route.name === 'home'}<Home />
        {:else if router.route.name === 'add'}<EntryForm start={router.route} />
        {:else if router.route.name === 'edit'}<EntryForm entryId={router.route.id} />
        {:else if router.route.name === 'entries'}<Entries />
        {:else if router.route.name === 'month'}<Month />
        {:else if router.route.name === 'match'}<Match />
        {:else}<Settings />{/if}
      </div>
    {/key}
    {#if ['home', 'month', 'entries', 'settings'].includes(router.route.name)}<TabBar />{/if}
  {/if}
</div>
<Toast />
