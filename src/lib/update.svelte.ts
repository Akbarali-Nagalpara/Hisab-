import { registerSW } from 'virtual:pwa-register'

class Update {
  ready = $state(false)
  apply = () => void install(true)
}

export const update = new Update()
const install = registerSW({ immediate: true, onNeedRefresh: () => { update.ready = true } })
