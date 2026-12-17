<script lang="ts">
  import ImportBackup from '../components/ImportBackup.svelte'
  import InstallButton from '../components/InstallButton.svelte'
  import OpeningForm from '../components/OpeningForm.svelte'
  import { install } from '../lib/install.svelte'
</script>

<main class="rise px-5 pt-[max(3rem,env(safe-area-inset-top))] pb-8">
  <h1 class="text-3xl font-bold tracking-tight">Hisab</h1>
  <p class="mt-3 mb-8 text-soft">
    One bank account, two people's money. Enter how much of today's bank balance belongs to each of you.
  </p>
  <OpeningForm button="Start" />
  {#if !install.installed}<div class="mt-3"><InstallButton plain /></div>{/if}
  <div class="mt-10 border-t border-line pt-6">
    <p class="mb-3 text-sm text-soft">Used the app before? Bring your entries back from a backup file.</p>
    <ImportBackup />
  </div>
</main>
