<script lang="ts">
  import type { monthlyTrend } from '../lib/calculations'
  import { niceTicks, shortMoney } from '../lib/chart'
  import { displayDate, monthLabel } from '../lib/dates'
  import { money } from '../lib/money'

  let { title, months, selected, onpick }: {
    title: string; months: ReturnType<typeof monthlyTrend>; selected: string; onpick: (month: string) => void
  } = $props()

  let pointed = $state<string>()
  const shown = $derived(months.find(({ month }) => month === (pointed ?? selected)) ?? months[months.length - 1])
  const ticks = $derived(niceTicks(0, Math.max(...months.flatMap(({ income, spent }) => [Number(income), Number(spent)]))))
  const top = $derived(ticks[ticks.length - 1])
  const height = (paise: bigint) => `${(Number(paise) / top) * 100}%`
</script>

<div>
  <!-- The legend also reads out the month being pointed at or selected. -->
  <div class="flex items-baseline justify-between gap-3">
    <h2 class="heading">{title}</h2>
    <p class="text-sm text-soft">{monthLabel(shown.month)}</p>
  </div>
  <div class="mt-1 flex flex-wrap gap-x-6 gap-y-1">
    {#each [{ name: 'Income', value: shown.income, colour: 'bg-green' }, { name: 'Expenses', value: shown.spent, colour: 'bg-sage' }] as key (key.name)}
      <p class="flex items-center gap-2">
        <span class="size-2.5 rounded-[3px] {key.colour}" aria-hidden="true"></span>
        <span class="text-sm text-soft">{key.name}</span>
        <strong class="font-semibold">{money(key.value)}</strong>
      </p>
    {/each}
  </div>

  <div class="relative mt-5 h-52 pl-12">
    <div class="absolute inset-x-0 top-0 bottom-8" aria-hidden="true">
      {#each ticks as tick (tick)}
        <div class="absolute right-0 left-12 h-px bg-line" style:bottom="{(tick / top) * 100}%"></div>
        <span class="absolute left-0 translate-y-1/2 text-xs text-soft" style:bottom="{(tick / top) * 100}%">{shortMoney(tick)}</span>
      {/each}
    </div>
    <div class="relative flex h-full" role="group" aria-label="Income and expenses by month">
      {#each months as item, index (item.month)}
        {@const current = item.month === selected}
        <button type="button" aria-pressed={current}
          aria-label="{monthLabel(item.month)}: income {money(item.income)}, expenses {money(item.spent)}"
          class="group flex h-full min-w-0 flex-1 flex-col rounded-xl"
          onclick={() => onpick(item.month)} onfocus={() => { pointed = item.month }} onblur={() => { pointed = undefined }}
          onpointerenter={(event) => { if (event.pointerType === 'mouse') pointed = item.month }} onpointerleave={() => { pointed = undefined }}>
          <span class="flex min-h-0 flex-1 items-end justify-center gap-0.5 transition-opacity duration-150 {pointed && pointed !== item.month ? 'opacity-50' : ''}">
            <span class="rise-bar w-[38%] max-w-5 rounded-t-[4px] bg-green" style:height={height(item.income)} style:animation-delay="{index * 40}ms"></span>
            <span class="rise-bar w-[38%] max-w-5 rounded-t-[4px] bg-sage" style:height={height(item.spent)} style:animation-delay="{index * 40 + 40}ms"></span>
          </span>
          <span class="grid h-8 place-items-end justify-center text-xs min-[360px]:text-sm {current ? 'font-bold text-ink' : 'text-soft'}">
            <span class="rounded-full px-1 min-[360px]:px-2 ">{displayDate(`${item.month}-01`, { month: 'short' })}</span>
          </span>
        </button>
      {/each}
    </div>
  </div>
</div>
