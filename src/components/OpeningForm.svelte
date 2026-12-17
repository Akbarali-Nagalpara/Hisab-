<script lang="ts">
  import { app } from '../lib/app.svelte'
  import { money, moneyInput, parseAmount } from '../lib/money'
  import { failureMessage, saveOpening } from '../lib/storage'
  import AmountField from './AmountField.svelte'

  let { button, onsaved }: { button: string; onsaved?: () => void } = $props()
  const settings = app.settings
  let mine = $state(settings ? moneyInput(settings.myOpeningPaise) : '')
  let brothers = $state(settings ? moneyInput(settings.brotherOpeningPaise) : '')
  let submitted = $state(false)
  let saving = $state(false)
  let failure = $state('')

  const myAmount = $derived(parseAmount(mine, true))
  const brotherAmount = $derived(parseAmount(brothers, true))

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    submitted = true
    failure = ''
    if (saving || myAmount.paise === undefined || brotherAmount.paise === undefined) return
    saving = true
    try {
      await saveOpening(myAmount.paise, brotherAmount.paise)
      submitted = false
      onsaved?.()
    } catch (error) {
      failure = failureMessage(error, 'The starting balances were not saved.')
    } finally {
      saving = false
    }
  }
</script>

<form class="space-y-5" novalidate onsubmit={submit}>
  <AmountField label="My money" bind:value={mine} error={submitted ? myAmount.error : undefined} />
  <AmountField label="Brother's money" bind:value={brothers} error={submitted ? brotherAmount.error : undefined}
    hint="Enter 0 if there is none." />
  {#if failure}<p role="alert" class="font-medium text-danger">{failure}</p>{/if}
  {#if myAmount.paise !== undefined && brotherAmount.paise !== undefined}
    <p aria-live="polite">Bank total: <strong class="font-bold">{money(BigInt(myAmount.paise) + BigInt(brotherAmount.paise))}</strong></p>
  {/if}
  <button class="btn btn-main w-full" disabled={saving}>{button}</button>
</form>
