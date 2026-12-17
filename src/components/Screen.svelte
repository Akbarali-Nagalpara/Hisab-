<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import { goBack } from '../lib/router.svelte'
  import Icon from './Icon.svelte'

  let { title, tab = false, children }: { title: string; tab?: boolean; children: Snippet } = $props()
  let heading: HTMLHeadingElement
  // Moves screen readers to the new screen, unless a field already took focus.
  onMount(() => {
    if (document.activeElement === document.body) heading.focus({ preventScroll: true })
  })
</script>

<main class="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] {tab ? 'pb-[calc(6rem+env(safe-area-inset-bottom))]' : 'pb-[calc(2rem+env(safe-area-inset-bottom))]'}">
  <header class="mb-4 flex min-h-12 items-center gap-1 {tab ? '' : '-ml-3'}">
    {#if !tab}<button type="button" class="grid size-12 place-items-center rounded-full" aria-label="Back" onclick={goBack}>
      <Icon name="back" />
    </button>{/if}
    <h1 bind:this={heading} tabindex="-1" class="font-bold {tab ? 'text-2xl' : 'text-xl'}">{title}</h1>
  </header>
  {@render children()}
</main>
