<script lang="ts" generics="T extends string">
  let { label, options, value = $bindable(), hideLabel = false, onCard = false }: {
    label: string; options: { value: T; label: string }[]; value: T; hideLabel?: boolean; onCard?: boolean
  } = $props()
  const name = $props.id()
</script>

<fieldset class="min-w-0">
  <legend class={hideLabel ? 'sr-only' : 'mb-1.5 font-medium'}>{label}</legend>
  <div class="flex gap-1 rounded-full p-1 {onCard ? 'bg-tint' : 'bg-card'}">
    {#each options as option (option.value)}
      <label class="relative grid min-h-12 flex-1 cursor-pointer place-items-center rounded-full px-1 text-center font-semibold
        transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent
        {value === option.value ? 'bg-accent text-white' : 'text-soft'}">
        <input type="radio" {name} value={option.value} bind:group={value} class="absolute inset-0 cursor-pointer opacity-0" />
        {option.label}
      </label>
    {/each}
  </div>
</fieldset>
