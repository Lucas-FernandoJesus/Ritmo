import { useEffect, useState } from 'react'
import type { StoragePersistence } from '../core/types'

// Conexão atual e pedido de armazenamento persistente do navegador.
export function useDeviceStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  const [storagePersistence, setStoragePersistence] = useState<StoragePersistence>('checking')

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline) }
  }, [])

  useEffect(() => {
    async function requestPersistence() {
      if (!navigator.storage?.persist || !navigator.storage?.persisted) return setStoragePersistence('unsupported')
      try {
        const already = await navigator.storage.persisted()
        const granted = already || await navigator.storage.persist()
        setStoragePersistence(granted ? 'granted' : 'not-granted')
      } catch { setStoragePersistence('not-granted') }
    }
    requestPersistence()
  }, [])

  return { online, storagePersistence }
}
