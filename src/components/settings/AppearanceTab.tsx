import { Sun, Moon } from 'lucide-react'

export default function AppearanceTab() {
  return (
    <div className="max-w-3xl">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Theme</h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <button className="border-2 border-sage-500 rounded-xl p-6 text-center bg-sage-50/30">
            <Sun className="w-8 h-8 mx-auto mb-3 text-amber-500" />
            <span className="text-sm font-medium text-gray-900">Light</span>
            <p className="text-xs text-sage-600 mt-1">Active</p>
          </button>

          <button className="border border-gray-200 rounded-xl p-6 text-center opacity-50 cursor-not-allowed">
            <Moon className="w-8 h-8 mx-auto mb-3 text-gray-400" />
            <span className="text-sm font-medium text-gray-500">Dark</span>
            <p className="text-xs text-gray-400 mt-1">Coming soon</p>
          </button>
        </div>
      </div>
    </div>
  )
}
