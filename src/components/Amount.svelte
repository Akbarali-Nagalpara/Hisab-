<script module lang="ts">
  // Remembers what was last on screen, so a balance animates from it after an entry is saved.
  const lastShown = new Map<string, number>()
</script>

<script lang="ts">
  import { cubicOut } from 'svelte/easing'
  import { prefersReducedMotion, Tween } from 'svelte/motion'
  import { money } from '../lib/money'

  let { paise, name, large = false }: { paise: bigint; name: string; large?: boolean } = $props()

  const target = $derived(Number(paise))
  // svelte-ignore state_referenced_locally
  const shown = new Tween(lastShown.get(name) ?? target, { duration: 250, easing: cubicOut })

  $effect(() => {
    lastShown.set(name, target)
    void shown.set(target, { duration: prefersReducedMotion.current ? 0 : 250 })
  })

  const exact = $derived(money(paise))
  // While moving, show whole rupees; once settled, show the exact amount.
  const text = $derived(shown.current === target ? exact : money(Math.round(shown.current / 100) * 100))
  const size = $derived(
    exact.length <= 11 ? (large ? 'text-[min(2.875rem,12vw)]' : 'text-[1.75rem]')
    : exact.length <= 15 ? (large ? 'text-[min(2.25rem,9vw)]' : 'text-2xl')
    : 'text-xl',
  )
</script>

<span class="block font-bold tracking-tight leading-tight proportional-nums {size}">
  <span aria-hidden="true">{text}</span><span class="sr-only">{exact}</span>
</span>
