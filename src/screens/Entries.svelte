<script lang="ts">
  import Choice from '../components/Choice.svelte'
  import EntryList from '../components/EntryList.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { entriesByMonth } from '../lib/calculations'
  import { monthLabel } from '../lib/dates'
  import { money } from '../lib/money'
  import { go } from '../lib/router.svelte'

  const groups = $derived(entriesByMonth(app.entries, app.filter))
</script>

<Screen title="Entries" tab>
  <Choice label="Show entries for" hideLabel bind:value={app.filter}
    options={[{ value: 'all', label: 'All' }, { value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />

  {#each groups as group (group.month)}
    <section class="card mt-3 lg:mt-4.5" aria-labelledby="month-{group.month}">
      <div class="border-b border-line pb-3">
        <h2 id="month-{group.month}" class="heading">{monthLabel(group.month)}</h2>
        <p class="flex flex-wrap gap-x-4 text-sm text-soft">
          <span>{app.filter === 'brother' ? "Brother's" : 'My'} income <strong class="font-semibold text-ink">{money(group.income)}</strong></span>
          <span>Expenses <strong class="font-semibold text-ink">{money(group.spent)}</strong></span>
        </p>
      </div>
      <EntryList entries={group.entries} />
    </section>
  {:else}
    <div class="card mt-3">
      <p class="mb-4 text-soft">
        {app.entries.length ? `No entries for ${app.filter === 'me' ? 'you' : 'your brother'} yet.` : 'No entries yet.'}
      </p>
      <button type="button" class="btn btn-main w-full" onclick={() => go(app.filter === 'brother' ? 'add/in/brother' : 'add/in/me')}>Add entry</button>
    </div>
  {/each}
</Screen>
