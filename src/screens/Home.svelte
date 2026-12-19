<script lang="ts">
  import Amount from '../components/Amount.svelte'
  import BalanceChart from '../components/BalanceChart.svelte'
  import BankSplit from '../components/BankSplit.svelte'
  import EntryList from '../components/EntryList.svelte'
  import Icon from '../components/Icon.svelte'
  import InstallButton from '../components/InstallButton.svelte'
  import Logo from '../components/Logo.svelte'
  import MonthChart from '../components/MonthChart.svelte'
  import NoteBars from '../components/NoteBars.svelte'
  import { app } from '../lib/app.svelte'
  import { dailyBalances, monthlyTrend, overspendMessages, totalsByNote } from '../lib/calculations'
  import { displayDate, monthLabel } from '../lib/dates'
  import { install } from '../lib/install.svelte'
  import { money } from '../lib/money'
  import { go, goTab } from '../lib/router.svelte'
  import { update } from '../lib/update.svelte'

  const messages = $derived(overspendMessages(app.balances))
  const recent = $derived(app.entries.slice(0, 5))
  const thisMonth = $derived(app.today.slice(0, 7))
  const trend = $derived(monthlyTrend(app.entries, 'me', thisMonth))
  const current = $derived(trend[trend.length - 1])
  const days = $derived(app.settings ? dailyBalances(app.settings, app.entries, 'me', thisMonth, app.today) : [])
  const spending = $derived(totalsByNote(app.entries, 'me', 'out', thisMonth))
  const spentToday = $derived(app.entries.reduce((sum, { owner, type, date, amountPaise }) =>
    owner === 'me' && type === 'out' && date === app.today ? sum + BigInt(amountPaise) : sum, 0n))

  function openMonth(month: string, section?: 'every-month' | 'spending') {
    app.month = month === thisMonth ? undefined : month
    app.monthOwner = 'me'
    goTab('month')
    // Runs after the new screen has been drawn and moved to its top.
    if (section) setTimeout(() => document.getElementById(section)?.scrollIntoView())
  }
</script>

<main class="mx-auto max-w-[560px] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:max-w-[1280px] lg:px-8 lg:pt-6 lg:pb-10">
  <h1 class="mb-4 lg:sr-only"><Logo /></h1>

  {#if update.ready}
    <button type="button" class="btn btn-main mb-4 w-full text-sm" disabled={update.updating} onclick={() => update.apply()}>{update.updating ? 'Updating…' : 'A new version is ready. Update now'}</button>
  {/if}

  <div class="grid grid-cols-1 gap-3 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-4.5 xl:grid-cols-[23.75rem_minmax(0,1fr)_18.75rem]">
    <div class="grid grid-cols-1 gap-3 lg:gap-4.5">
      <section class="rounded-[1.375rem] bg-deep p-5 text-white lg:p-6" aria-label="My money">
        <p class="text-mist">My money</p>
        <Amount name="me" paise={app.balances.me} large />
        <div class="mt-5 grid grid-cols-2 gap-2.5 lg:mt-6">
          <button type="button" class="btn bg-white text-deep outline-white" onclick={() => go('add/in/me')}><Icon name="plus" size={18} /> Income</button>
          <button type="button" class="btn bg-[#1f6049] text-white outline-white" onclick={() => go('add/out/me')}><Icon name="minus" size={18} /> Expense</button>
        </div>
      </section>

      {#each messages as message (message)}
        <p role="status" class="rise rounded-[1.375rem] border-2 border-danger bg-card px-5 py-3.5 font-semibold text-danger">{message}</p>
      {/each}

      <section class="card" aria-labelledby="this-month">
        <div class="-mt-2 flex items-center justify-between gap-3">
          <h2 id="this-month" class="heading">{monthLabel(thisMonth)}</h2>
          <button type="button" class="-mr-2 min-h-11 rounded-xl px-2 text-sm font-semibold text-accent" onclick={() => openMonth(thisMonth, 'every-month')}>All months</button>
        </div>
        <dl class="grid grid-cols-2 gap-x-4 gap-y-3">
          <div><dt class="text-sm text-soft">My income</dt><dd class="text-xl font-bold tracking-tight">{money(current.income)}</dd></div>
          <div><dt class="text-sm text-soft">My expenses</dt><dd class="text-xl font-bold tracking-tight">{money(current.spent)}</dd></div>
          <div class="border-t border-line pt-3"><dt class="text-sm text-soft">{current.left < 0n ? 'Overspent' : 'Saved'}</dt><dd class="font-semibold">{money(current.left < 0n ? -current.left : current.left)}</dd></div>
          <div class="border-t border-line pt-3"><dt class="text-sm text-soft">Spent today</dt><dd class="font-semibold">{money(spentToday)}</dd></div>
        </dl>
      </section>

      <section class="card" aria-label="Brother's money">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-soft">Brother's money</p>
            <Amount name="brother" paise={app.balances.brother} />
          </div>
          <div class="flex gap-2">
            <button type="button" class="grid size-12 place-items-center rounded-[0.875rem] bg-tint text-accent" aria-label="Brother's money in" onclick={() => go('add/in/brother')}><Icon name="plus" size={18} /></button>
            <button type="button" class="grid size-12 place-items-center rounded-[0.875rem] bg-tint text-accent" aria-label="Brother's money out" onclick={() => go('add/out/brother')}><Icon name="minus" size={18} /></button>
          </div>
        </div>
      </section>

      <section class="card" aria-label="Bank account">
        <div class="flex items-center justify-between gap-3">
          <h2 class="heading">In the bank</h2>
          <p class="text-xl font-bold tracking-tight">{money(app.balances.total)}</p>
        </div>
        <BankSplit names />
      </section>

      {#if !install.installed && !install.hidden}
        <section class="card" aria-label="Install">
          <div class="flex items-start gap-3">
            <p class="flex-1"><span class="heading block">Put Hisab on your home screen</span>
              <span class="text-sm text-soft">It opens like any other app and works without internet.</span></p>
            <button type="button" class="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-soft" aria-label="Hide this" onclick={() => install.hide()}><Icon name="close" size={20} /></button>
          </div>
          <div class="mt-3"><InstallButton plain /></div>
        </section>
      {/if}
    </div>

    <div class="grid grid-cols-1 gap-3 lg:gap-4.5">
      <section class="card">
        <MonthChart title="Last 6 months" months={trend} selected={thisMonth} onpick={openMonth} />
      </section>
      {#if days.length}
        <section class="card">
          <BalanceChart title="My money in {displayDate(app.today, { month: 'long' })}" {days} />
        </section>
      {/if}
    </div>

    <div class="grid grid-cols-1 gap-3 lg:col-span-2 lg:grid-cols-2 lg:items-start lg:gap-4.5 xl:col-span-1 xl:grid-cols-1">
      <section class="card" aria-labelledby="recent">
        <div class="-mt-2 flex items-center justify-between">
          <h2 id="recent" class="heading">Last entries</h2>
          {#if recent.length}
            <button type="button" class="-mr-2 min-h-11 rounded-xl px-2 text-sm font-semibold text-accent" onclick={() => goTab('entries')}>See all</button>
          {/if}
        </div>
        {#if recent.length}
          <EntryList entries={recent} />
        {:else}
          <p class="mt-1 text-soft">Nothing yet. When money comes in or goes out, tap Income or Expense.</p>
        {/if}
      </section>
      {#if spending.length}
        <section class="card">
          <NoteBars title="Where money was spent" rows={spending} total={current.spent} limit={4} />
          {#if spending.length > 4}
            <button type="button" class="btn btn-plain mt-4 w-full text-sm" onclick={() => openMonth(thisMonth, 'spending')}>See all {spending.length}</button>
          {/if}
        </section>
      {/if}
    </div>
  </div>
</main>
