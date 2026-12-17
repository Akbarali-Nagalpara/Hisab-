<script module lang="ts">
  import type { Owner } from '../lib/model'
  // Kept while the app is open, so returning from an entry shows the same month.
  const view = $state<{ month?: string; owner: Owner }>({ owner: 'me' })
</script>

<script lang="ts">
  import Choice from '../components/Choice.svelte'
  import Icon from '../components/Icon.svelte'
  import MonthTotals from '../components/MonthTotals.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { monthTotals, totalsByNote } from '../lib/calculations'
  import { monthLabel, shiftMonth } from '../lib/dates'
  import { money } from '../lib/money'

  const thisMonth = $derived(app.today.slice(0, 7))
  const month = $derived(view.month ?? thisMonth)
  const totals = $derived(monthTotals(app.entries, view.owner, month))
  const sections = $derived([
    { title: 'Where income came from', total: totals.income, rows: totalsByNote(app.entries, view.owner, 'in', month), bar: 'bg-in' },
    { title: 'Where money was spent', total: totals.spent, rows: totalsByNote(app.entries, view.owner, 'out', month), bar: 'bg-out' },
  ])
  const move = (step: number) => {
    const next = shiftMonth(month, step)
    view.month = next === thisMonth ? undefined : next
  }
</script>

<Screen title="Month" tab>
  <Choice label="Show month for" hideLabel bind:value={view.owner}
    options={[{ value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />

  <div class="card mt-4">
    <div class="-mx-2 mb-3 flex items-center justify-between">
      <button type="button" class="grid size-12 place-items-center rounded-full" aria-label="Previous month" onclick={() => move(-1)}><Icon name="back" /></button>
      <h2 class="text-lg font-bold" aria-live="polite">{monthLabel(month)}</h2>
      <button type="button" class="grid size-12 place-items-center rounded-full disabled:opacity-30" aria-label="Next month"
        disabled={month >= thisMonth} onclick={() => move(1)}><Icon name="next" /></button>
    </div>
    <MonthTotals {...totals} />
  </div>

  {#each sections as section (section.title)}
    {#if section.rows.length}
      <section class="card mt-4">
        <h2 class="mb-3 font-bold">{section.title}</h2>
        <ul class="space-y-4">
          {#each section.rows as row (row.name.toLowerCase())}
            <li>
              <div class="flex items-baseline justify-between gap-3">
                <span class="min-w-0 truncate">{row.name || 'No name'}{#if row.count > 1}<span class="text-sm text-soft">, {row.count} times</span>{/if}</span>
                <span class="font-semibold whitespace-nowrap">{money(row.total)}</span>
              </div>
              <div class="mt-1.5 h-2" aria-hidden="true">
                <div class="h-full min-w-1 rounded-r-sm {section.bar}" style:width="{Number((row.total * 1000n) / section.total) / 10}%"></div>
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/each}
  {#if !totals.income && !totals.spent}
    <p class="mt-6 text-center text-soft">No entries in {monthLabel(month)}.</p>
  {/if}
</Screen>
