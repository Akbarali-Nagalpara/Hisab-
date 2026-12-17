<script lang="ts">
  import type { totalsByNote } from '../lib/calculations'
  import { money } from '../lib/money'

  let { rows }: { rows: ReturnType<typeof totalsByNote> } = $props()
</script>

<ul class="space-y-3.5">
  {#each rows as row (row.name.toLowerCase())}
    <li>
      <div class="flex items-baseline justify-between gap-3 text-[0.9375rem]">
        <span class="min-w-0 truncate">{row.name || 'No name'}{#if row.count > 1}<span class="text-sm text-soft">, {row.count} times</span>{/if}</span>
        <span class="font-semibold whitespace-nowrap tabular-nums">{money(row.total)}</span>
      </div>
      <!-- Compared with the largest, which fills the width. -->
      <div class="mt-1.5 h-2 min-w-1 rounded-r-[4px] bg-accent transition-[width] duration-300" style:width="{Number((row.total * 1000n) / rows[0].total) / 10}%" aria-hidden="true"></div>
    </li>
  {/each}
</ul>
