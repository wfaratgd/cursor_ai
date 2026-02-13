import { SettingsPanel } from '../components'

export function SettingsPage() {
  return (
    <div className="py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
          Settings
        </h1>
        <SettingsPanel />
      </div>
    </div>
  )
}
