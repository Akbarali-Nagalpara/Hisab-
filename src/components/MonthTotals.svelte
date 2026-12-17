<script lang="ts">
  import { money } from '../lib/money'

  let { income, spent, left }: { income: bigint; spent: bigint; left: bigint } = $props()
</script>

<dl class="grid grid-cols-2 gap-4 sm:grid-cols-3">
  <div class="rounded-[1.375rem] bg-deep p-5 text-white max-sm:col-span-2">
    <dt class="text-mist">{left < 0n ? 'Spent more than earned' : 'Saved'}</dt>
    <dd class="text-3xl font-bold tracking-tight">{money(left < 0n ? -left : left)}</dd>
  </div>
  <div class="card">
    <dt class="text-soft">Income</dt><dd class="text-xl font-bold tracking-tight sm:text-3xl">{money(income)}</dd>
  </div>
  <div class="card">
    <dt class="text-soft">Expenses</dt><dd class="text-xl font-bold tracking-tight sm:text-3xl">{money(spent)}</dd>
  </div>
</dl>
