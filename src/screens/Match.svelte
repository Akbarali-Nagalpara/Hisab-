<script lang="ts">
  import AmountField from '../components/AmountField.svelte'
  import Icon from '../components/Icon.svelte'
  import Screen from '../components/Screen.svelte'
  import { app } from '../lib/app.svelte'
  import { matchMessage } from '../lib/calculations'
  import { displayDate } from '../lib/dates'
  import type { Owner } from '../lib/model'
  import { money, parseAmount } from '../lib/money'
  import { go } from '../lib/router.svelte'
  import { failureMessage, matchBank } from '../lib/storage'

  let balance = $state('')
  let submitted = $state(false)
  let checking = $state(false)
  let failure = $state('')
  let result = $state<{ balance: string; difference: bigint }>()

  const parsed = $derived(parseAmount(balance, true))
  // A result only counts for the balance it was checked against.
  const current = $derived(result?.balance === balance ? result : undefined)

  // The difference is the missing amount, so the new entry opens with it filled in.
  function addMissing(owner: Owner) {
    if (!current) return
    const missing = current.difference
    go(`add/${missing > 0n ? 'in' : 'out'}/${owner}/${missing > 0n ? missing : -missing}`)
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    submitted = true
    failure = ''
    if (checking || parsed.paise === undefined) return
    checking = true
    const checked = balance
    try {
      result = { balance: checked, difference: await matchBank(parsed.paise) }
    } catch (error) {
      result = undefined
      failure = failureMessage(error, 'The match was not saved.')
    } finally {
      checking = false
    }
  }
</script>

<Screen title="Check with bank">
  <form class="space-y-5" novalidate onsubmit={submit}>
    <p class="text-soft">The app's total is <strong class="font-semibold text-ink">{money(app.balances.total)}</strong>. Open your bank app and enter the balance it shows.</p>
    <AmountField label="Balance in the bank" bind:value={balance} autofocus error={submitted ? parsed.error : undefined} />
    <button class="btn btn-main w-full" disabled={checking}>Check</button>
  </form>

  <div aria-live="polite" class="mt-6">
    {#if failure}<p class="font-medium text-danger">{failure}</p>{/if}
    {#if current}
      {#if current.difference === 0n}
        <div class="rise flex items-center gap-3 rounded-3xl bg-me p-5 text-white">
          <Icon name="check" size={32} />
          <div>
            <p class="text-xl font-bold">{matchMessage(0n)}</p>
            <p>{displayDate(app.settings?.lastMatchedAt ?? app.today, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      {:else}
        <div class="rise card">
          <p class="text-xl font-bold">{matchMessage(current.difference)}</p>
          <p class="mt-2">{current.difference > 0n ? 'Whose money came in?' : 'Who spent it?'} Choose one to add it now.</p>
          <div class="mt-4 grid gap-2">
            <button type="button" class="btn btn-main" onclick={() => addMissing('me')}>{current.difference > 0n ? 'It is my income' : 'It is my expense'}</button>
            <button type="button" class="btn bg-brother text-onbrother" onclick={() => addMissing('brother')}>{current.difference > 0n ? "It is my brother's money" : 'My brother spent it'}</button>
            <button type="button" class="btn btn-plain" onclick={() => go('entries')}>Check all entries</button>
          </div>
        </div>
      {/if}
    {/if}
  </div>
</Screen>
