<script lang="ts">
  import ImportBackup from '../components/ImportBackup.svelte'
  import InstallButton from '../components/InstallButton.svelte'
  import OpeningForm from '../components/OpeningForm.svelte'
  import UpdateButton from '../components/UpdateButton.svelte'
  import Screen from '../components/Screen.svelte'
  import { app, notify } from '../lib/app.svelte'
  import { createBackup, createCsv, download } from '../lib/backup'
  import { install } from '../lib/install.svelte'

  function exportBackup() {
    if (app.settings) download(JSON.stringify(createBackup(app.settings, app.entries), null, 2), 'application/json', 'json')
  }
</script>

<Screen title="Settings" tab>
  <div class="grid gap-3">
  {#if !install.installed}
    <section class="card" aria-labelledby="install">
      <h2 id="install" class="heading">Install</h2>
      <p class="mt-1 mb-4 text-sm text-soft">Put the app on your home screen. It works without internet.</p>
      <InstallButton />
    </section>
  {/if}

  <section class="card" aria-labelledby="update">
    <h2 id="update" class="heading">App update</h2>
    <UpdateButton />
  </section>

  <section class="card" aria-labelledby="opening">
    <h2 id="opening" class="heading">Starting balances</h2>
    <p class="mt-1 mb-4 text-sm text-soft">The money each of you had when you started. This is not counted as income.</p>
    <!-- Reopened after an import so the fields show the imported balances. -->
    {#key `${app.settings?.myOpeningPaise}/${app.settings?.brotherOpeningPaise}`}
      <OpeningForm button="Save starting balances" onsaved={() => notify('Starting balances saved')} />
    {/key}
  </section>

  <section class="card" aria-labelledby="backup">
    <h2 id="backup" class="heading">Backup</h2>
    <p class="mt-1 mb-4 text-sm text-soft">
      Your entries are saved only on this phone. Export a backup regularly and keep it somewhere else, such as Google Drive.
    </p>
    <div class="grid gap-3">
      <button type="button" class="btn btn-plain w-full" onclick={exportBackup}>Export backup</button>
      <div><ImportBackup /></div>
    </div>
  </section>

  <section class="card" aria-labelledby="csv">
    <h2 id="csv" class="heading">Spreadsheet</h2>
    <p class="mt-1 mb-4 text-sm text-soft">A CSV file of all entries for Excel or Google Sheets. It cannot be imported back.</p>
    <button type="button" class="btn btn-plain w-full" onclick={() => download(createCsv(app.entries), 'text/csv;charset=utf-8', 'csv')}>Export CSV</button>
  </section>
  </div>
</Screen>
