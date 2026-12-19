<script lang="ts">
  import AmountField from '../components/AmountField.svelte'
  import Choice from '../components/Choice.svelte'
  import Icon from '../components/Icon.svelte'
  import Screen from '../components/Screen.svelte'
  import { app, markSaved, removeEntry } from '../lib/app.svelte'
  import { overspendMessages, previewBalances, suggestNotes } from '../lib/calculations'
  import { displayDate, isLocalDate } from '../lib/dates'
  import type { EntryType, Owner } from '../lib/model'
  import { money, moneyInput, parseAmount } from '../lib/money'
  import { go, goBack } from '../lib/router.svelte'
  import { failureMessage, newId, saveEntry } from '../lib/storage'

  let { entryId, start }: { entryId?: string; start?: { type: EntryType; owner: Owner } } = $props()
  // The form keeps its own copy, so it is read once when the screen opens.
  // svelte-ignore state_referenced_locally
  const original = entryId ? app.entries.find(({ id }) => id === entryId) : undefined
  // svelte-ignore state_referenced_locally
  const isNew = !entryId
  // svelte-ignore state_referenced_locally
  const initial = start
  const id = original?.id ?? newId()

  let owner = $state<Owner>(original?.owner ?? initial?.owner ?? 'me')
  let type = $state<EntryType>(original?.type ?? initial?.type ?? 'in')
  let amount = $state(original ? moneyInput(original.amountPaise) : '')
  let date = $state(original?.date ?? app.today)
  let note = $state(original?.note ?? '')
  let submitted = $state(false)
  let saving = $state(false)
  let failure = $state('')

  const suggestions = $derived(suggestNotes(app.entries, owner, type))
  const title = $derived(
    !isNew ? 'Edit entry' : `${owner === 'me' ? 'My' : "Brother's"} ${type === 'in' ? 'income' : 'expense'}`,
  )
  const parsed = $derived(parseAmount(amount))
  // An expense without a name cannot be traced later.
  const missingName = $derived(type === 'out' && !note.trim())
  const validDate = $derived(isLocalDate(date))
  const preview = $derived(
    app.settings && parsed.paise !== undefined
      ? previewBalances(app.settings, app.entries, { owner, type, amountPaise: parsed.paise }, id)
      : undefined,
  )
  const people = $derived<Owner[]>(original && original.owner !== owner ? [owner, original.owner] : [owner])

  async function remove() {
    goBack()
    await removeEntry(id)
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    submitted = true
    failure = ''
    if (saving || parsed.paise === undefined || !validDate || missingName) return
    saving = true
    try {
      await saveEntry(id, { owner, type, amountPaise: parsed.paise, date, note: note.trim() }, isNew)
      markSaved(id)
      goBack()
    } catch (error) {
      failure = failureMessage(error, 'This entry was not saved.')
      saving = false
    }
  }
</script>

<Screen {title}>
  {#if !isNew && !original}
    <p class="mb-5">This entry no longer exists.</p>
    <button type="button" class="btn btn-main w-full" onclick={() => go('entries')}>See all entries</button>
  {:else}
    <form class="card space-y-5" novalidate onsubmit={submit}>
      <AmountField label="Amount" bind:value={amount} autofocus={isNew} error={submitted ? parsed.error : undefined} />

      <div>
        <label for="note" class="mb-1.5 block font-medium">{type === 'in' ? 'From which project or person?' : 'Spent on what?'}{#if type === 'in'} <span class="font-normal text-soft">(optional)</span>{/if}</label>
        <input id="note" type="text" bind:value={note} maxlength="120" autocomplete="off" enterkeyhint="done" class="field"
          aria-invalid={submitted && missingName ? 'true' : undefined} aria-describedby={submitted && missingName ? 'note-error' : undefined} />
        {#if submitted && missingName}
          <p id="note-error" role="alert" class="mt-1.5 text-sm font-medium text-danger">Write or choose what it was for.</p>
        {/if}
        <div class="mt-2 flex flex-wrap gap-2">
          {#each suggestions as name (name)}
            <button type="button" aria-pressed={note.trim() === name} onclick={() => { note = note.trim() === name ? '' : name }}
              class="min-h-11 max-w-full truncate rounded-full px-4 text-sm font-semibold {note.trim() === name ? 'bg-accent text-white' : 'bg-tint text-accent'}">{name}</button>
          {/each}
        </div>
      </div>

      <div>
        <label for="date" class="mb-1.5 block font-medium">Date</label>
        <input id="date" type="date" bind:value={date} class="field appearance-none"
          aria-invalid={validDate ? undefined : 'true'} aria-describedby="day" />
        {#if validDate}
          <p id="day" class="mt-1.5 text-sm text-soft">
            {date === app.today ? 'Today, ' : ''}{displayDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        {:else}
          <p id="day" role="alert" class="mt-1.5 text-sm font-medium text-danger">Choose a date.</p>
        {/if}
      </div>

      <div class="grid gap-3">
        <Choice label="Income or expense" hideLabel onCard bind:value={type}
          options={[{ value: 'in', label: 'Income' }, { value: 'out', label: 'Expense' }]} />
        <Choice label="Whose money" hideLabel onCard bind:value={owner}
          options={[{ value: 'me', label: 'Me' }, { value: 'brother', label: 'Brother' }]} />
      </div>

      <div aria-live="polite" class="rounded-[0.875rem] bg-tint px-4 py-3">
        {#each people as person (person)}
          <p>
            {person === 'me' ? 'My money' : "Brother's money"} {preview ? 'will be' : 'is now'}
            <strong class="font-semibold">{money((preview ?? app.balances)[person])}</strong>
          </p>
        {/each}
        {#if preview}
          {#each overspendMessages(preview) as message (message)}
            <p class="mt-1 text-sm font-medium text-danger">{message}</p>
          {/each}
        {/if}
      </div>

      {#if failure}<p role="alert" class="font-medium text-danger">{failure}</p>{/if}
      <div class="grid grid-cols-[1fr_2fr] gap-3">
        <button type="button" class="btn btn-plain" onclick={goBack}>Cancel</button>
        <button class="btn btn-main" disabled={saving}>Save</button>
      </div>
      {#if !isNew}
        <button type="button" class="btn w-full text-danger" onclick={remove}><Icon name="trash" size={20} /> Delete entry</button>
      {/if}
    </form>
  {/if}
</Screen>
