<script lang="ts">
  import { app, removeEntry } from '../lib/app.svelte'
  import { displayDate } from '../lib/dates'
  import type { Entry } from '../lib/model'
  import { money } from '../lib/money'
  import { go } from '../lib/router.svelte'
  import Icon from './Icon.svelte'

  let { entry, deletable = false }: { entry: Entry; deletable?: boolean } = $props()
  const kind = $derived(entry.type === 'in' ? 'Income' : 'Expense')
  const title = $derived(entry.note || kind)
</script>

<div class="flex items-center rounded-xl {app.justSavedId === entry.id ? 'arrive' : ''}">
  <button type="button" onclick={() => go(`edit/${encodeURIComponent(entry.id)}`)}
    class="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-xl py-2.5 text-left">
    <span class="w-[4.25rem] shrink-0 rounded-lg py-1 text-center text-xs font-semibold
      {entry.owner === 'me' ? 'bg-me text-white' : 'bg-brother text-onbrother'}">{entry.owner === 'me' ? 'Me' : 'Brother'}</span>
    <span class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
      <span class="min-w-0 flex-[1_1_6rem]">
        <span class="block truncate font-medium">{title}</span>
        <span class="block text-xs text-soft">
          {displayDate(entry.date, { weekday: 'short', day: 'numeric', month: 'short' })}{entry.note ? ` · ${kind}` : ''}
        </span>
      </span>
      <span class="font-semibold whitespace-nowrap {entry.type === 'in' ? 'text-in' : 'text-out'}">{entry.type === 'in' ? '+' : '−'}{money(entry.amountPaise)}</span>
    </span>
    <span class="sr-only">Edit entry</span>
  </button>
  {#if deletable}
    <button type="button" class="-mr-3 grid size-12 shrink-0 place-items-center rounded-full text-soft"
      aria-label="Delete {title}, {money(entry.amountPaise)}" onclick={() => removeEntry(entry.id)}>
      <Icon name="trash" size={20} />
    </button>
  {/if}
</div>
