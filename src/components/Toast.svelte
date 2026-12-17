<script lang="ts">
  import { closeToast, toast, undoDelete } from '../lib/app.svelte'
</script>

<div role="status" class="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[440px] px-5">
  {#if toast.current}
    <div class="rise pointer-events-auto flex items-center gap-1 rounded-2xl py-1 pr-1 pl-4 text-white shadow-lg
      {toast.current.error ? 'bg-danger' : 'bg-ink'}">
      <p class="flex-1 py-2 text-sm font-medium">{toast.current.message}</p>
      {#if toast.current.undo}
        <button type="button" class="min-h-12 rounded-xl px-4 font-semibold underline underline-offset-4 outline-white" onclick={undoDelete}>Undo</button>
      {/if}
      {#if toast.current.error}
        <button type="button" class="min-h-12 rounded-xl px-4 font-semibold outline-white" onclick={closeToast}>Close</button>
      {/if}
    </div>
  {/if}
</div>
