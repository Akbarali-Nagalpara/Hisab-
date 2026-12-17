<script lang="ts">
  import BalanceChart from '../components/BalanceChart.svelte'
  import Choice from '../components/Choice.svelte'
  import Icon from '../components/Icon.svelte'
  import MonthChart from '../components/MonthChart.svelte'
  import MonthTotals from '../components/MonthTotals.svelte'
  import NoteBars from '../components/NoteBars.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { dailyBalances, monthlyTrend, monthTotals, totalsByNote } from '../lib/calculations'
  import { monthLabel, shiftMonth } from '../lib/dates'

  const thisMonth = $derived(app.today.slice(0, 7))
  const month = $derived(app.month ?? thisMonth)
  const owner = $derived(app.monthOwner)
  const totals = $derived(monthTotals(app.entries, owner, month))
  // The chart stays on the latest six months, and moves back only for an older month.
  const trendEnd = $derived(month < shiftMonth(thisMonth, -5) ? month : thisMonth)
  const days = $derived(app.settings ? dailyBalances(app.settings, app.entries, owner, month, app.today) : [])
  const sections = $derived([
    { title: 'Where income came from', rows: totalsByNote(app.entries, owner, 'in', month) },
    { title: 'Where money was spent', rows: totalsByNote(app.entries, owner, 'out', month) },
  ])
  const show = (next: string) => { app.month = next === thisMonth ? undefined : next }
</script>

<Screen title="Month" tab wide>
  <div class="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4.5">
    <div class="flex min-h-14 items-center justify-between rounded-full bg-card px-1">
      <button type="button" class="grid size-12 place-items-center rounded-full" aria-label="Previous month" onclick={() => show(shiftMonth(month, -1))}><Icon name="back" /></button>
      <h2 class="heading" aria-live="polite">{monthLabel(month)}</h2>
      <button type="button" class="grid size-12 place-items-center rounded-full disabled:opacity-30" aria-label="Next month"
        disabled={month >= thisMonth} onclick={() => show(shiftMonth(month, 1))}><Icon name="next" /></button>
    </div>
    <Choice label="Show month for" hideLabel bind:value={app.monthOwner}
      options={[{ value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />
  </div>

  <section class="mt-3 lg:mt-4.5" aria-label="Totals for {monthLabel(month)}"><MonthTotals {...totals} /></section>

  <div class="mt-3 grid grid-cols-1 gap-3 lg:mt-4.5 lg:grid-cols-2 lg:items-start lg:gap-4.5">
    <section class="card">
      <MonthChart title="Income and expenses" months={monthlyTrend(app.entries, owner, trendEnd)} selected={month} onpick={show} />
    </section>
    {#if days.length}
      <section class="card">
        <BalanceChart title={owner === 'me' ? 'My money day by day' : "Brother's money day by day"} {days} />
      </section>
    {/if}
    {#each sections as section (section.title)}
      {#if section.rows.length}
        <section class="card">
          <h2 class="heading mb-3">{section.title}</h2>
          <NoteBars rows={section.rows} />
        </section>
      {/if}
    {/each}
    {#if !totals.income && !totals.spent}
      <p class="card text-soft">No entries in {monthLabel(month)}.</p>
    {/if}
  </div>
</Screen>
