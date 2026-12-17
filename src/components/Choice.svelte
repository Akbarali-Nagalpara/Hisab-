<script lang="ts" generics="T extends string">
  let { label, options, value = $bindable(), hideLabel = false }: {
    label: string; options: { value: T; label: string }[]; value: T; hideLabel?: boolean
  } = $props()
  const name = $props.id()
  const selected = (option: T) =>
    option === 'me' ? 'bg-me text-white' : option === 'brother' ? 'bg-brother text-onbrother'
    : option === 'in' ? 'bg-in text-paper' : option === 'out' ? 'bg-out text-paper' : 'bg-ink text-paper'
</script>

<fieldset class="min-w-0">
  <legend class={hideLabel ? 'sr-only' : 'mb-1.5 font-medium'}>{label}</legend>
  <div class="flex gap-1 rounded-2xl bg-tint p-1">
    {#each options as option (option.value)}
      <label class="relative grid min-h-12 flex-1 cursor-pointer place-items-center rounded-xl px-1 text-center font-semibold
        transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-link
        {value === option.value ? selected(option.value) : 'text-ink'}">
        <input type="radio" {name} value={option.value} bind:group={value} class="absolute inset-0 cursor-pointer opacity-0" />
        {option.label}
      </label>
    {/each}
  </div>
</fieldset>
