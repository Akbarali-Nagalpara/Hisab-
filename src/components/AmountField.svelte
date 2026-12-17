<script lang="ts">
  let { label, value = $bindable(), error, hint, autofocus = false }: {
    label: string; value: string; error?: string; hint?: string; autofocus?: boolean
  } = $props()
  const id = $props.id()
  let input: HTMLInputElement
  $effect(() => { if (autofocus) input.focus({ preventScroll: true }) })
</script>

<div>
  <label for={id} class="mb-1.5 block font-medium">{label}</label>
  <div class="relative">
    <span class="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-2xl font-medium" aria-hidden="true">₹</span>
    <input {id} bind:this={input} bind:value type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done"
      placeholder="0" maxlength="24" class="field py-2 pr-4 pl-10 text-2xl font-semibold placeholder:text-soft/50"
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} />
  </div>
  {#if error}
    <p id="{id}-error" role="alert" class="mt-1.5 text-sm font-medium text-danger">{error}</p>
  {:else if hint}
    <p id="{id}-hint" class="mt-1.5 text-sm text-soft">{hint}</p>
  {/if}
</div>
