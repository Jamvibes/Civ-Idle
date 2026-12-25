import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const approved = new Set(['ROOTS','FLAME','MASTER','COUNCIL','COPPER','SAIL','EXCHANGE','LEGACY'])

// No native client is loaded for browser builds, smoke tests or ordinary installs.
export function steamAwards(appId, load=()=>require('@hagicode/steamworks.js')) {
  if (!Number.isSafeInteger(appId) || appId<=0) return () => false
  try {
    const client = load().init(appId)
    const received = new Set()
    return id => {
      if (!approved.has(id)) return false
      if (received.has(id)) return true
      try {
        if (client.achievement.activate(id)) received.add(id)
      } catch { return false }
      return received.has(id)
    }
  } catch (error) {
    console.warn('Steam unavailable, keeping local achievements', error.message)
    return () => false
  }
}
