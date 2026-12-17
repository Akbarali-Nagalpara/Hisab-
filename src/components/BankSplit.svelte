<script lang="ts">
  import { app } from '../lib/app.svelte'

  let { names = false }: { names?: boolean } = $props()
  const share = $derived(
    app.balances.me > 0n && app.balances.brother > 0n
      ? Math.round(Number((app.balances.me * 1000n) / app.balances.total) / 10)
      : undefined,
  )
</script>

<!-- Hidden when someone's money is zero or below, because there is no share to show. -->
{#if share !== undefined}
  <div class="my-3.5 flex h-2.5 gap-0.5" aria-hidden="true">
    <div class="rounded-[3px] bg-green transition-[width] duration-300" style:width="{share}%"></div>
    <div class="flex-1 rounded-[3px] bg-sage"></div>
  </div>
  {#if names}
    <p class="flex justify-between text-sm">
      <span class="flex items-center gap-2"><span class="size-2.5 rounded-[3px] bg-green" aria-hidden="true"></span>Me <strong class="font-semibold">{share}%</strong></span>
      <span class="flex items-center gap-2"><span class="size-2.5 rounded-[3px] bg-sage" aria-hidden="true"></span>Brother <strong class="font-semibold">{100 - share}%</strong></span>
    </p>
  {/if}
{/if}
