<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { goBack } from '../lib/router.svelte'
  import Icon from './Icon.svelte'

  let { title, tab = false, wide = false, children }: { title: string; tab?: boolean; wide?: boolean; children: Snippet } = $props()
  let heading: HTMLHeadingElement
  // Moves screen readers to the new screen, unless a field already took focus.
  onMount(() => {
    if (document.activeElement === document.body) heading.focus({ preventScroll: true })
  })
</script>

<main class="mx-auto max-w-[560px] px-4 pt-[max(0.75rem,env(safe-area-inset-top))] lg:px-8 lg:pt-6 lg:pb-12
  {wide ? 'lg:max-w-[1280px]' : 'lg:max-w-[720px]'}
  {tab ? 'pb-[calc(6rem+env(safe-area-inset-bottom))]' : 'pb-[calc(2rem+env(safe-area-inset-bottom))]'}">
  <header class="mb-3 flex min-h-12 items-center gap-1 {tab ? '' : '-ml-3'}">
    {#if !tab}<button type="button" class="grid size-12 place-items-center rounded-full" aria-label="Back" onclick={goBack}>
      <Icon name="back" />
    </button>{/if}
    <h1 bind:this={heading} tabindex="-1" class="font-bold tracking-tight {tab ? 'text-[1.75rem]' : 'text-xl'}">{title}</h1>
  </header>
  {@render children()}
</main>
