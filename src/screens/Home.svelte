<script lang="ts">
  import Amount from '../components/Amount.svelte'
  import EntryRow from '../components/EntryRow.svelte'
  import Icon from '../components/Icon.svelte'
  import InstallButton from '../components/InstallButton.svelte'
  import MonthTotals from '../components/MonthTotals.svelte'
  import { app } from '../lib/app.svelte'
  import { monthTotals, overspendMessages } from '../lib/calculations'
  import { displayDate, monthLabel } from '../lib/dates'
  import { install } from '../lib/install.svelte'
  import { go, goTab } from '../lib/router.svelte'
  import { update } from '../lib/update.svelte'

  const messages = $derived(overspendMessages(app.balances))
  const recent = $derived(app.entries.slice(0, 5))
  const lastMatched = $derived(app.settings?.lastMatchedAt)
  const month = $derived(app.today.slice(0, 7))
  const split = $derived(app.balances.me > 0n && app.balances.brother > 0n)
</script>

<main class="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))]">
  <h1 class="sr-only">Hisab</h1>

  {#if update.ready}
    <button type="button" class="btn btn-plain mb-4 w-full text-sm" onclick={update.apply}>A new version is ready. Update now</button>
  {/if}

  <section class="px-1" aria-label="In the bank">
    <p class="text-soft">In the bank</p>
    <Amount name="total" paise={app.balances.total} />
    {#if split}
      <div class="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        <div class="bg-me split" style:flex-grow={Number(app.balances.me)}></div>
        <div class="bg-brother split" style:flex-grow={Number(app.balances.brother)}></div>
      </div>
    {/if}
  </section>

  <section class="mt-4 rounded-3xl bg-me p-5 text-white" aria-label="My money">
    <p class="font-medium">My money</p>
    <Amount name="me" paise={app.balances.me} large />
    <div class="mt-4 grid grid-cols-2 gap-2.5">
      <button type="button" class="btn bg-white text-[#123087] outline-white" onclick={() => go('add/in/me')}><Icon name="plus" /> Income</button>
      <button type="button" class="btn bg-black/25 text-white outline-white" onclick={() => go('add/out/me')}><Icon name="minus" /> Expense</button>
    </div>
  </section>

  <section class="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-brother py-4 pr-4 pl-5 text-onbrother" aria-label="Brother's money">
    <div>
      <p class="font-medium">Brother's money</p>
      <Amount name="brother" paise={app.balances.brother} />
    </div>
    <div class="flex gap-2">
      <button type="button" class="grid size-13 place-items-center rounded-2xl bg-black/12 outline-onbrother" aria-label="Brother's money in" onclick={() => go('add/in/brother')}><Icon name="plus" /></button>
      <button type="button" class="grid size-13 place-items-center rounded-2xl bg-black/12 outline-onbrother" aria-label="Brother's money out" onclick={() => go('add/out/brother')}><Icon name="minus" /></button>
    </div>
  </section>

  {#each messages as message (message)}
    <p role="status" class="rise mt-3 rounded-2xl border-2 border-danger px-4 py-3 font-medium text-danger">{message}</p>
  {/each}

  {#if !install.installed && !install.hidden}
    <section class="card mt-4" aria-label="Install">
      <p class="mb-3">Keep Hisab on your home screen. It opens like any other app and works without internet.</p>
      <InstallButton plain />
      <button type="button" class="mt-1 min-h-12 w-full rounded-xl text-sm font-semibold text-soft" onclick={() => install.hide()}>Not now</button>
    </section>
  {/if}

  <section class="card mt-4" aria-labelledby="month">
    <div class="-mt-2 mb-1 flex items-center justify-between">
      <h2 id="month" class="font-bold">My {monthLabel(month)}</h2>
      <button type="button" class="-mr-2 min-h-12 rounded-xl px-2 font-semibold text-link" onclick={() => goTab('month')}>Details</button>
    </div>
    <MonthTotals {...monthTotals(app.entries, 'me', month)} />
  </section>

  <button type="button" class="card mt-4 flex w-full items-center justify-between text-left" onclick={() => go('match')}>
    <span>
      <span class="block font-bold">Check with bank</span>
      <span class="block text-sm text-soft">
        {lastMatched ? `Last matched ${displayDate(lastMatched, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'See if the app and your bank agree'}
      </span>
    </span>
    <Icon name="next" />
  </button>

  <section class="card mt-4" aria-labelledby="recent">
    <div class="-mt-2 flex items-center justify-between">
      <h2 id="recent" class="font-bold">Last entries</h2>
      {#if recent.length}
        <button type="button" class="-mr-2 min-h-12 rounded-xl px-2 font-semibold text-link" onclick={() => goTab('entries')}>See all</button>
      {/if}
    </div>
    {#if recent.length}
      <ul class="divide-y divide-line">
        {#each recent as entry (entry.id)}<li><EntryRow {entry} /></li>{/each}
      </ul>
    {:else}
      <p class="mt-2 text-soft">Nothing yet. When money comes in or goes out, tap Income or Expense above.</p>
    {/if}
  </section>
</main>
