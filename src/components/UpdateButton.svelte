<script lang="ts">
  import { update } from '../lib/update.svelte'

  const built = new Date(__BUILT_AT__).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
</script>

<p class="mt-1 mb-4 text-sm text-soft">
  You have the version from {built}. Updating keeps all your entries.
</p>
{#if update.ready}
  <button type="button" class="btn btn-main w-full" disabled={update.updating} onclick={() => update.apply()}>{update.updating ? 'Updating…' : 'Update now'}</button>
{:else}
  <button type="button" class="btn btn-plain w-full" disabled={update.check === 'checking'} onclick={() => update.checkNow()}>{update.check === 'checking' ? 'Checking…' : 'Check for update'}</button>
{/if}
<p role="status" class="text-sm font-medium {update.check === 'failed' && !update.ready ? 'text-danger' : 'text-soft'}">
  {#if update.ready}<span class="mt-2 block">A new version is ready.</span>
  {:else if update.check === 'latest'}<span class="mt-2 block">You have the latest version.</span>
  {:else if update.check === 'failed'}<span class="mt-2 block">Could not check. Connect to the internet and try again.</span>{/if}
</p>
