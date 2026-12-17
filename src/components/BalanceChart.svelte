<script lang="ts">
  import { niceTicks, shortMoney } from '../lib/chart'
  import { displayDate } from '../lib/dates'
  import { money } from '../lib/money'

  let { title, days }: {
    title: string; days: { date: string; balance: bigint }[]
  } = $props()

  const daysInMonth = $derived(new Date(Number(days[0].date.slice(0, 4)), Number(days[0].date.slice(5, 7)), 0).getDate())

  const plot = { top: 10, bottom: 168, left: 48, height: 200 }
  let width = $state(0)
  let pointed = $state<number>()

  const at = $derived(Math.min(pointed ?? days.length - 1, days.length - 1))
  const values = $derived(days.map(({ balance }) => Number(balance)))
  const ticks = $derived(niceTicks(Math.min(...values), Math.max(...values)))
  const right = $derived(Math.max(width - 8, plot.left + 1))
  const x = (index: number) => plot.left + (index / (daysInMonth - 1)) * (right - plot.left)
  const y = (paise: number) =>
    plot.bottom - ((paise - ticks[0]) / (ticks[ticks.length - 1] - ticks[0])) * (plot.bottom - plot.top)
  // Money moves in steps: the balance holds until the day it changes.
  const line = $derived(values.map((value, index) => (index ? `H${x(index)}V${y(value)}` : `M${x(0)} ${y(value)}`)).join(''))
  const dateMarks = $derived([1, 8, 15, 22, daysInMonth])

  function point(event: PointerEvent & { currentTarget: HTMLElement }) {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left
    const index = Math.round(((offset - plot.left) / (right - plot.left)) * (daysInMonth - 1))
    pointed = Math.max(0, Math.min(days.length - 1, index))
  }

  function step(event: KeyboardEvent) {
    const next = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: days.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    pointed = Math.max(0, Math.min(days.length - 1, next))
  }
</script>

<div class="flex flex-wrap items-baseline justify-between gap-x-3">
  <h2 class="heading">{title}</h2>
  <p class="text-sm text-soft">{displayDate(days[at].date, { day: 'numeric', month: 'short' })} <strong class="font-semibold text-ink">{money(days[at].balance)}</strong></p>
</div>

<div bind:clientWidth={width} class="relative mt-4 touch-pan-y rounded-xl" style:height="{plot.height}px"
  role="slider" tabindex="0" aria-label={title} aria-valuemin={1} aria-valuemax={days.length} aria-valuenow={at + 1}
  aria-valuetext="{displayDate(days[at].date, { day: 'numeric', month: 'long' })}: {money(days[at].balance)}"
  onpointermove={point} onpointerdown={point} onpointerleave={() => { pointed = undefined }} onkeydown={step} onblur={() => { pointed = undefined }}>
  {#if width}
    <svg {width} height={plot.height} class="block text-xs" aria-hidden="true">
      {#each ticks as tick (tick)}
        <line x1={plot.left} x2={right} y1={y(tick)} y2={y(tick)} stroke="var(--color-line)" />
        <text x="0" y={y(tick)} dy="0.35em" fill="var(--color-soft)">{shortMoney(tick)}</text>
      {/each}
      {#each dateMarks as day, index (day)}
        <text x={x(day - 1)} y={plot.height - 6} fill="var(--color-soft)" text-anchor={index === 0 ? 'start' : index === 4 ? 'end' : 'middle'}>{day}</text>
      {/each}
      <path d="{line}V{y(0)}H{x(0)}Z" fill="var(--color-green)" opacity="0.12" />
      <path d={line} fill="none" stroke="var(--color-green)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      {#if pointed !== undefined}
        <line x1={x(at)} x2={x(at)} y1={plot.top} y2={plot.bottom} stroke="var(--color-edge)" />
      {/if}
      <circle cx={x(at)} cy={y(values[at])} r="5" fill="var(--color-green)" stroke="var(--color-card)" stroke-width="2" />
    </svg>
  {/if}
</div>
