<script lang="ts">
  const paths = {
    back: 'M15 5l-7 7 7 7',
    down: 'M5 9l7 7 7-7',
    next: 'M9 5l7 7-7 7',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    install: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14',
    home: 'M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z',
    month: 'M5 20v-7M12 20V4M19 20V9',
    list: 'M4 6h16M4 12h16M4 18h10',
    arrowIn: 'M17 7L7 17M7 9v8h8',
    arrowOut: 'M7 17L17 7M9 7h8v8',
    close: 'M6 6l12 12M18 6L6 18',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
    settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5',
  }
  let { name, size = 22 }: { name: keyof typeof paths; size?: number } = $props()
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true"><path d={paths[name]} /></svg>
