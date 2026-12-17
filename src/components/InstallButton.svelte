<script lang="ts">
  import { install } from '../lib/install.svelte'
  import Icon from './Icon.svelte'

  let { plain = false }: { plain?: boolean } = $props()
  let dialog: HTMLDialogElement

  async function press() {
    if (!(await install.open())) dialog.showModal()
  }
</script>

<button type="button" class="btn w-full {plain ? 'btn-plain' : 'btn-main'}" onclick={press}>
  <Icon name="install" /> Install app
</button>

<dialog bind:this={dialog} aria-labelledby="install-title"
  class="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-3xl bg-card p-6 text-ink open:rise">
  <h2 id="install-title" class="text-lg font-bold">Install on your phone</h2>
  {#if install.steps === 'insecure'}
    <p class="mt-2">This address is not secure, so the phone cannot install from it. Open the app's https:// address and try again.</p>
  {:else if install.steps === 'apple'}
    <ol class="mt-3 list-decimal space-y-2 pl-5">
      <li>Open this page in Safari.</li>
      <li>Tap the Share button.</li>
      <li>Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
    </ol>
    <p class="mt-3 text-sm text-soft">On iPhone the installed app starts empty. If you already have entries here, export a backup in Settings first, then import it in the installed app.</p>
  {:else}
    <ol class="mt-3 list-decimal space-y-2 pl-5">
      <li>Open this page in Chrome.</li>
      <li>Tap the ⋮ menu at the top right.</li>
      <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
    </ol>
    <p class="mt-3 text-sm text-soft">If it is already installed, open it from your home screen.</p>
  {/if}
  <button type="button" class="btn btn-plain mt-5 w-full" onclick={() => dialog.close()}>Close</button>
</dialog>
