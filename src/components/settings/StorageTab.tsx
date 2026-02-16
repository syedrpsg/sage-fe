import { HardDrive } from 'lucide-react'

export default function StorageTab() {
  return (
    <div className="max-w-3xl">
      <div className="card">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <HardDrive className="w-5 h-5 text-sage-600" />
          <h3 className="text-lg font-semibold text-gray-900">S3 Storage</h3>
        </div>

        <div className="px-6 py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Bucket</span>
              <p className="font-mono text-gray-700 mt-1">sage-ai-uploads</p>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Region</span>
              <p className="font-mono text-gray-700 mt-1">ap-south-1</p>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Max File Size</span>
              <p className="font-mono text-gray-700 mt-1">10 MB</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Storage configuration coming in a future release.
          </p>
        </div>
      </div>
    </div>
  )
}
