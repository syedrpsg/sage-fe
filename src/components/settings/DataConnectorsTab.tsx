import { Database, CheckCircle } from 'lucide-react'

export default function DataConnectorsTab() {
  return (
    <div className="max-w-3xl">
      <div className="card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-sage-600" />
            <h3 className="text-lg font-semibold text-gray-900">Spencers ClickHouse</h3>
          </div>
          <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            Connected
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Host</span>
              <p className="font-mono text-gray-700 mt-1">*****.spencers.in</p>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Port</span>
              <p className="font-mono text-gray-700 mt-1">8443</p>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Database</span>
              <p className="font-mono text-gray-700 mt-1">spencers</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Connection management coming in a future release.
          </p>
        </div>
      </div>
    </div>
  )
}
