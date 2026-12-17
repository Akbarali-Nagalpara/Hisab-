<script lang="ts">
  import { flip } from 'svelte/animate'
  import { prefersReducedMotion } from 'svelte/motion'
  import Choice from '../components/Choice.svelte'
  import EntryRow from '../components/EntryRow.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { entriesByMonth } from '../lib/calculations'
  import { monthLabel } from '../lib/dates'
  import { money } from '../lib/money'
  import { go } from '../lib/router.svelte'

  const groups = $derived(entriesByMonth(app.entries, app.filter))
  const duration = $derived(prefersReducedMotion.current ? 0 : 200)
</script>

<Screen title="Entries" tab>
  <Choice label="Show entries for" hideLabel bind:value={app.filter}
    options={[{ value: 'all', label: 'All' }, { value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />

  {#each groups as group (group.month)}
    <section class="card mt-4" aria-labelledby="month-{group.month}">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-line pb-3">
        <h2 id="month-{group.month}" class="font-bold">{monthLabel(group.month)}</h2>
        <p class="text-sm text-soft">
          {app.filter === 'brother' ? 'Brother' : 'Me'}
          <strong class="font-semibold text-in">+{money(group.income)}</strong>
          <strong class="font-semibold text-out">−{money(group.spent)}</strong>
        </p>
      </div>
      <ul class="divide-y divide-line">
        {#each group.entries as entry (entry.id)}
          <li animate:flip={{ duration }}><EntryRow {entry} deletable /></li>
        {/each}
      </ul>
    </section>
  {:else}
    <p class="mt-8 mb-5 text-soft">
      {app.entries.length ? `No entries for ${app.filter === 'me' ? 'you' : 'your brother'} yet.` : 'No entries yet.'}
    </p>
    <button type="button" class="btn btn-main w-full" onclick={() => go(app.filter === 'brother' ? 'add/in/brother' : 'add/in/me')}>Add entry</button>
  {/each}
</Screen>
