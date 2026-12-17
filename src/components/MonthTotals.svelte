<script lang="ts">
  import { money } from '../lib/money'

  let { income, spent, left }: { income: bigint; spent: bigint; left: bigint } = $props()
</script>

<dl class="space-y-1.5">
  <div class="flex items-baseline justify-between gap-3">
    <dt class="text-soft">Income</dt><dd class="font-semibold text-in">{income ? '+' : ''}{money(income)}</dd>
  </div>
  <div class="flex items-baseline justify-between gap-3">
    <dt class="text-soft">Expenses</dt><dd class="font-semibold text-out">{spent ? '−' : ''}{money(spent)}</dd>
  </div>
  <div class="flex items-baseline justify-between gap-3 border-t border-line pt-2">
    <dt class="font-semibold">{left < 0n ? 'Spent more than earned' : 'Saved'}</dt>
    <dd class="text-xl font-bold">{money(left < 0n ? -left : left)}</dd>
  </div>
</dl>
