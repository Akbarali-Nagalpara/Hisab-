<script lang="ts">
  import { flip } from 'svelte/animate'
  import { prefersReducedMotion } from 'svelte/motion'
  import { app } from '../lib/app.svelte'
  import { displayDate } from '../lib/dates'
  import type { Entry } from '../lib/model'
  import { money } from '../lib/money'
  import { go } from '../lib/router.svelte'
  import Icon from './Icon.svelte'

  let { entries }: { entries: readonly Entry[] } = $props()
  const duration = $derived(prefersReducedMotion.current ? 0 : 200)
  const kind = (entry: Entry) => (entry.type === 'in' ? 'Income' : 'Expense')
</script>

<ul class="divide-y divide-line">
  {#each entries as entry (entry.id)}
    <li animate:flip={{ duration }}>
      <button type="button" onclick={() => go(`edit/${encodeURIComponent(entry.id)}`)}
        class="flex min-h-16 w-full items-center gap-3 rounded-lg py-2.5 text-left {app.justSavedId === entry.id ? 'arrive' : ''}">
        <span class="grid size-10 shrink-0 place-items-center rounded-[0.875rem] bg-tint text-accent">
          <Icon name={entry.type === 'in' ? 'arrowIn' : 'arrowOut'} size={18} />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-semibold">{entry.note || kind(entry)}</span>
          <span class="block truncate text-sm text-soft">{entry.owner === 'me' ? 'Me' : 'Brother'}, {displayDate(entry.date, { day: 'numeric', month: 'short' })}</span>
        </span>
        <span class="font-semibold whitespace-nowrap tabular-nums {entry.type === 'in' ? 'text-green' : ''}">{entry.type === 'in' ? '+' : '−'}{money(entry.amountPaise)}</span>
        <span class="sr-only">{kind(entry)}. Edit entry</span>
      </button>
    </li>
  {/each}
</ul>
