import { useState, useEffect } from 'react'
import apiClient from '../../api/client'

export default function DBStatus() {
  const [connected, setConnected] = useState<boolean | null>(null)

  useEffect(() => {
    const check = async () => {
      try {
        const res = await apiClient.get('/health')
        setConnected(res.data?.status === 'ok' || res.status === 200)
      } catch {
        setConnected(false)
      }
    }

    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [])

  if (connected === null) return null

  return (
    <div className="flex items-center justify-center gap-1.5 py-1.5">
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          connected ? 'bg-green-500' : 'bg-red-500'
        }`}
      />
      <span className="text-xs text-gray-400">
        Spencers ClickHouse {connected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  )
}
