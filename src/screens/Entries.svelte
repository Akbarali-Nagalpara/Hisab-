<script lang="ts">
  import Choice from '../components/Choice.svelte'
  import EntryList from '../components/EntryList.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { entriesByMonth, monthTotals } from '../lib/calculations'
  import { monthLabel } from '../lib/dates'
  import type { Owner } from '../lib/model'
  import { money } from '../lib/money'
  import { go } from '../lib/router.svelte'

  const shown = $derived(app.typeFilter === 'all' ? app.entries : app.entries.filter(({ type }) => type === app.typeFilter))
  const groups = $derived(entriesByMonth(shown, app.filter))
  const people = $derived<Owner[]>(app.filter === 'all' ? ['me', 'brother'] : [app.filter])
</script>

<Screen title="Entries" tab>
  <div class="grid gap-2">
  <Choice label="Show entries for" hideLabel bind:value={app.filter}
    options={[{ value: 'all', label: 'Both' }, { value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />
  <Choice label="Show income or expenses" hideLabel bind:value={app.typeFilter}
    options={[{ value: 'all', label: 'All' }, { value: 'in', label: 'Income' }, { value: 'out', label: 'Expenses' }]} />
  </div>

  {#each groups as group (group.month)}
    <section class="card mt-3 lg:mt-4.5" aria-labelledby="month-{group.month}">
      <div class="border-b border-line pb-3">
        <h2 id="month-{group.month}" class="heading">{monthLabel(group.month)}</h2>
        {#each people as person (person)}
          {@const totals = monthTotals(group.entries, person, group.month)}
          <div class="mt-1.5 flex items-end gap-4 text-sm text-soft">
            {#if people.length > 1}<p class="w-14 shrink-0 font-semibold text-ink">{person === 'me' ? 'Me' : 'Brother'}</p>{/if}
            {#if app.typeFilter !== 'out'}<p class="flex-1">Income <strong class="block font-semibold text-ink">{money(totals.income)}</strong></p>{/if}
            {#if app.typeFilter !== 'in'}<p class="flex-1">Expenses <strong class="block font-semibold text-ink">{money(totals.spent)}</strong></p>{/if}
          </div>
        {/each}
      </div>
      <EntryList entries={group.entries} />
    </section>
  {:else}
    <div class="card mt-3">
      <p class="mb-4 text-soft">
        {app.entries.length ? 'No entries match these choices.' : 'No entries yet.'}
      </p>
      <button type="button" class="btn btn-main w-full" onclick={() => go(`add/${app.typeFilter === 'out' ? 'out' : 'in'}/${app.filter === 'brother' ? 'brother' : 'me'}`)}>Add entry</button>
    </div>
  {/each}
</Screen>
