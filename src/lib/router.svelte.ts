import { tick } from 'svelte'
import type { EntryType, Owner } from './model'

export type Route =
  | { name: 'home' | 'month' | 'entries' | 'match' | 'settings' }
  | { name: 'add'; type: EntryType; owner: Owner; paise?: number }
  | { name: 'edit'; id: string }

function readRoute(): Route {
  const [name, id, owner, paise] = location.hash.replace(/^#\/?/, '').split('/')
  if (name === 'add') {
    return { name, type: id === 'out' ? 'out' : 'in', owner: owner === 'brother' ? 'brother' : 'me', paise: Number(paise) || undefined }
  }
  if (name === 'edit' && id) return { name, id: decodeURIComponent(id) }
  if (name === 'month' || name === 'entries' || name === 'match' || name === 'settings') return { name }
  return { name: 'home' }
}

const readDepth = (): number => history.state?.depth ?? 0

// Each browser history step is one screen, so the phone's back button works everywhere.
let depth = readDepth()
const scrollByDepth = new Map<number, number>()
history.scrollRestoration = 'manual'

// Opened straight on another screen: put Home underneath, so Back has somewhere to go.
if (depth === 0 && readRoute().name !== 'home') {
  const hash = location.hash
  history.replaceState({ depth: 0 }, '', '#/')
  history.pushState({ depth: 1 }, '', hash)
  depth = 1
}

export const router = $state({ route: readRoute(), key: 0, back: false, tab: false })

function show(nextDepth: number, scroll: number, tab = false) {
  router.tab = tab
  router.back = nextDepth < depth
  router.route = readRoute()
  router.key += 1
  depth = nextDepth
  void tick().then(() => scrollTo(0, scroll))
}

export function go(path: string) {
  scrollByDepth.set(depth, scrollY)
  history.pushState({ depth: depth + 1 }, '', `#/${path}`)
  show(depth + 1, 0)
}

/** Switches tab. Other tabs sit one step above Home, so Back from any of them returns Home. */
export function goTab(path: '' | 'month' | 'entries' | 'settings') {
  if (path === '') {
    if (depth > 0) history.go(-depth)
    else scrollTo(0, 0)
  } else if (depth === 0) {
    go(path)
    router.tab = true
  } else {
    history.replaceState({ depth }, '', `#/${path}`)
    show(depth, 0, true)
  }
}

export function goBack() {
  if (depth > 0) return history.back()
  history.replaceState({ depth: 0 }, '', '#/')
  show(-1, 0)
  depth = 0
}

addEventListener('popstate', () => {
  const next = readDepth()
  show(next, next < depth ? (scrollByDepth.get(next) ?? 0) : 0)
})
