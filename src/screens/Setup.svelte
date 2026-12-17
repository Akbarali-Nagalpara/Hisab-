<script lang="ts">
  import ImportBackup from '../components/ImportBackup.svelte'
  import InstallButton from '../components/InstallButton.svelte'
  import Logo from '../components/Logo.svelte'
  import OpeningForm from '../components/OpeningForm.svelte'
  import { install } from '../lib/install.svelte'
</script>

<main class="mx-auto grid max-w-[480px] gap-3 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8 lg:pt-14">
  <h1 class="mb-1"><Logo /></h1>
  <div class="rounded-[1.375rem] bg-deep p-6 text-white">
    <p class="text-[1.75rem] leading-tight font-bold tracking-tight">One bank account, two people's money.</p>
    <p class="mt-2 text-mist">Always know what is yours. Enter how much of today's bank balance belongs to each of you.</p>
  </div>
  <div class="card"><OpeningForm button="Start" /></div>
  <div class="card grid gap-3">
    {#if !install.installed}<InstallButton plain />{/if}
    <p class="text-sm text-soft">Used the app before? Bring your entries back from a backup file.</p>
    <div><ImportBackup /></div>
  </div>
</main>
