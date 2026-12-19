<script lang="ts">
  import { app } from '../lib/app.svelte'
  import type { totalsByNote } from '../lib/calculations'
  import { money } from '../lib/money'
  import EntryList from './EntryList.svelte'
  import Icon from './Icon.svelte'

  let { title, rows, total, limit = Infinity }: {
    title: string; rows: ReturnType<typeof totalsByNote>; total: bigint; limit?: number
  } = $props()

  const id = $props.id()
  const keyOf = (name: string) => `${title}/${name.toLowerCase()}`
  const share = (part: bigint) => {
    const percent = Math.round(Number((part * 1000n) / total) / 10)
    return percent ? `${percent}%` : 'under 1%'
  }
</script>

<div class="mb-2 flex items-baseline justify-between gap-3">
  <h2 class="heading">{title}</h2>
  <p class="font-bold whitespace-nowrap tabular-nums">{money(total)}</p>
</div>
<ul>
  {#each rows.slice(0, limit) as row, index (row.name.toLowerCase())}
    {@const open = app.openName === keyOf(row.name)}
    <li>
      <!-- Opens to the entries behind the total. -->
      <button type="button" class="w-full rounded-lg py-2 text-left" aria-expanded={open} aria-controls="{id}-{index}"
        onclick={() => { app.openName = open ? undefined : keyOf(row.name) }}>
        <span class="flex items-center justify-between gap-3 text-[0.9375rem]">
          <span class="flex min-w-0 items-center gap-1.5">
            <span class="truncate">{row.name || 'No name'}</span>
            <span class="shrink-0 text-soft transition-transform duration-150 {open ? 'rotate-180' : ''}"><Icon name="down" size={16} /></span>
          </span>
          <span class="font-semibold whitespace-nowrap tabular-nums">{money(row.total)}</span>
        </span>
        <span class="block text-sm text-soft">{share(row.total)}, {row.entries.length} {row.entries.length === 1 ? 'entry' : 'entries'}</span>
        <!-- Compared with the largest, which fills the width. -->
        <span class="mt-1.5 block h-2 min-w-1 rounded-r-[4px] bg-accent transition-[width] duration-300" style:width="{Number((row.total * 1000n) / rows[0].total) / 10}%" aria-hidden="true"></span>
      </button>
      <div id="{id}-{index}" hidden={!open}>
        {#if open}<div class="mb-2 border-b border-line"><EntryList entries={row.entries} /></div>{/if}
      </div>
    </li>
  {/each}
</ul>
