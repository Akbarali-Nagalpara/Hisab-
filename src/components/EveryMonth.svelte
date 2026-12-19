<script lang="ts">
  import type { everyMonth } from '../lib/calculations'
  import { displayDate } from '../lib/dates'
  import { money } from '../lib/money'

  let { total, years, selected, onpick }: ReturnType<typeof everyMonth> & {
    selected: string; onpick: (month: string) => void
  } = $props()
  const saved = (left: bigint) => (left < 0n ? `Overspent ${money(-left)}` : `Saved ${money(left)}`)
</script>

{#snippet amounts(sums: { income: bigint; spent: bigint })}
  <td class="py-2.5 pl-3 text-right font-semibold whitespace-nowrap tabular-nums">{money(sums.income)}</td>
  <td class="py-2.5 pr-2 pl-3 text-right font-semibold whitespace-nowrap tabular-nums">{money(sums.spent)}</td>
{/snippet}

<h2 class="heading mb-2">Every month</h2>
<div class="overflow-x-auto">
  <table class="w-full text-[0.9375rem]">
    <thead class="text-sm text-soft">
      <tr>
        <th scope="col" class="pb-2 pl-2 text-left font-normal">Month</th>
        <th scope="col" class="pb-2 pl-3 text-right font-normal">Income</th>
        <th scope="col" class="pr-2 pb-2 pl-3 text-right font-normal">Expenses</th>
      </tr>
    </thead>
    <tbody>
      <tr class="bg-deep text-white">
        <th scope="row" class="rounded-l-xl py-2.5 pl-3 text-left font-bold">Total<span class="block text-sm font-normal text-mist">{saved(total.left)}</span></th>
        <td class="py-2.5 pl-3 text-right font-bold whitespace-nowrap tabular-nums">{money(total.income)}</td>
        <td class="rounded-r-xl py-2.5 pr-2 pl-3 text-right font-bold whitespace-nowrap tabular-nums">{money(total.spent)}</td>
      </tr>
      {#each years as year (year.year)}
        {#if years.length > 1}
          <tr class="bg-tint">
            <th scope="row" class="py-2.5 pl-2 text-left font-bold">{year.year}<span class="block text-sm font-normal text-soft">{saved(year.left)}</span></th>
            {@render amounts(year)}
          </tr>
        {/if}
        {#each year.months as item (item.month)}
          <tr class="border-b border-line last:border-0">
            <th scope="row" class="text-left font-normal">
              <button type="button" class="min-h-12 w-full rounded-lg py-2 pl-2 text-left" aria-pressed={item.month === selected} onclick={() => onpick(item.month)}>
                <span class="block text-accent {item.month === selected ? 'font-bold' : 'font-semibold'}">{displayDate(`${item.month}-01`, { month: 'short', year: 'numeric' })}</span>
                <span class="block text-sm text-soft">{saved(item.left)}</span>
              </button>
            </th>
            {@render amounts(item)}
          </tr>
        {/each}
      {/each}
    </tbody>
  </table>
</div>
