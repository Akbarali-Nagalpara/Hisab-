<script lang="ts">
  import { app, notify } from '../lib/app.svelte'
  import { parseBackup } from '../lib/backup'
  import type { Backup } from '../lib/model'
  import { money } from '../lib/money'
  import { failureMessage, importBackup } from '../lib/storage'

  let backup = $state.raw<Backup>()
  let failure = $state('')
  let saving = $state(false)
  let dialog: HTMLDialogElement
  let picker: HTMLInputElement

  const count = (entries: number) => `${entries} ${entries === 1 ? 'entry' : 'entries'}`

  async function choose() {
    const file = picker.files?.[0]
    picker.value = ''
    if (!file) return
    failure = ''
    try {
      backup = parseBackup(await file.text())
      dialog.showModal()
    } catch (error) {
      failure = error instanceof Error && error.message.includes('Nothing was changed')
        ? error.message : 'This file could not be read. Nothing was changed.'
    }
  }

  async function confirm() {
    if (!backup || saving) return
    saving = true
    failure = ''
    try {
      await importBackup(backup)
      notify(`Backup imported: ${count(backup.entries.length)}`)
    } catch (error) {
      failure = failureMessage(error, 'The backup was not imported and nothing was changed.')
    } finally {
      saving = false
      dialog.close()
    }
  }
</script>

<input bind:this={picker} type="file" accept=".json,application/json" class="hidden" aria-label="Backup file" onchange={choose} />
<button type="button" class="btn btn-plain w-full" onclick={() => picker.click()}>Import backup</button>
{#if failure}<p role="alert" class="mt-2 text-sm font-medium text-danger">{failure}</p>{/if}

<dialog bind:this={dialog} aria-labelledby="import-title"
  class="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-3xl bg-card p-6 text-ink open:rise">
  {#if backup}
    <h2 id="import-title" class="text-lg font-semibold">{app.settings ? 'Replace everything in the app?' : 'Import this backup?'}</h2>
    <p class="mt-2">
      This backup from {new Date(backup.exportedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })} has
      {count(backup.entries.length)}, with starting balances of {money(backup.settings.myOpeningPaise)} for you and
      {money(backup.settings.brotherOpeningPaise)} for your brother.
    </p>
    {#if app.settings}
      <p class="mt-2 font-medium">Your current starting balances and {count(app.entries.length)} will be removed. This cannot be undone.</p>
    {/if}
    <div class="mt-5 grid gap-2">
      <button type="button" class="btn btn-main" disabled={saving} onclick={confirm}>{app.settings ? 'Replace with backup' : 'Import'}</button>
      <button type="button" class="btn btn-plain" onclick={() => dialog.close()}>Cancel</button>
    </div>
  {/if}
</dialog>
