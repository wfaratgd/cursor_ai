import { useState } from 'react'
import { useTheme } from '../../contexts/ThemeContext'
import { Button } from '../common/Button'
import { ToggleSwitch } from '../common/ToggleSwitch'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'appearance', label: 'Appearance' },
] as const

type TabId = (typeof TABS)[number]['id']

export function SettingsPanel() {
  const [activeTab, setActiveTab] = useState<TabId>('profile')
  const tabCount = TABS.length

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = index
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      newIndex = (index + 1) % tabCount
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      newIndex = (index - 1 + tabCount) % tabCount
    } else if (e.key === 'Home') {
      e.preventDefault()
      newIndex = 0
    } else if (e.key === 'End') {
      e.preventDefault()
      newIndex = tabCount - 1
    }
    if (newIndex !== index) setActiveTab(TABS[newIndex].id)
  }

  return (
    <div
      className="mx-auto max-w-2xl rounded-xl bg-white dark:bg-gray-900 shadow-lg dark:shadow-gray-950/50 overflow-hidden"
      role="region"
      aria-label="Settings"
    >
      {/* Tab list */}
      <div
        role="tablist"
        aria-label="Settings categories"
        className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto"
      >
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, index)}
            className={`min-w-[100px] flex-1 px-4 py-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 ${
              activeTab === tab.id
                ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 bg-gray-50 dark:bg-gray-800/50'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/30'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      <div className="p-6 sm:p-8">
        {activeTab === 'profile' && (
          <ProfileTab id="panel-profile" labelledBy="tab-profile" />
        )}
        {activeTab === 'notifications' && (
          <NotificationsTab id="panel-notifications" labelledBy="tab-notifications" />
        )}
        {activeTab === 'privacy' && (
          <PrivacyTab id="panel-privacy" labelledBy="tab-privacy" />
        )}
        {activeTab === 'appearance' && (
          <AppearanceTab id="panel-appearance" labelledBy="tab-appearance" />
        )}
      </div>
    </div>
  )
}

interface TabPanelProps {
  id: string
  labelledBy: string
}

function ProfileTab({ id, labelledBy }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      className="space-y-6"
    >
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Profile settings
      </h2>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Display name
          </label>
          <input
            id="profile-name"
            type="text"
            defaultValue="Alex Rivera"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Your name"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Email address
          </label>
          <input
            id="profile-email"
            type="email"
            defaultValue="alex@example.com"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            defaultValue="Product designer & coffee enthusiast."
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Tell us about yourself"
          />
        </div>
      </div>

      <Button variant="primary" onClick={() => alert('Profile saved')}>
        Save profile
      </Button>
    </div>
  )
}

function NotificationsTab({ id, labelledBy }: TabPanelProps) {
  const [emailNotif, setEmailNotif] = useState(true)
  const [pushNotif, setPushNotif] = useState(false)
  const [marketing, setMarketing] = useState(false)

  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      className="space-y-6"
    >
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Notification preferences
      </h2>

      <div className="space-y-6">
        <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Email notifications</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Receive updates via email</p>
          </div>
          <ToggleSwitch
            checked={emailNotif}
            onChange={(e) => setEmailNotif(e.target.checked)}
            aria-label="Enable email notifications"
            label={null}
          />
        </div>

        <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Push notifications</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Get notified in your browser</p>
          </div>
          <ToggleSwitch
            checked={pushNotif}
            onChange={(e) => setPushNotif(e.target.checked)}
            aria-label="Enable push notifications"
            label={null}
          />
        </div>

        <div className="flex items-center justify-between py-3">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Marketing emails</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Deals, tips, and product updates</p>
          </div>
          <ToggleSwitch
            checked={marketing}
            onChange={(e) => setMarketing(e.target.checked)}
            aria-label="Enable marketing emails"
            label={null}
          />
        </div>
      </div>

      <Button variant="primary" onClick={() => alert('Notifications saved')}>
        Save preferences
      </Button>
    </div>
  )
}

function PrivacyTab({ id, labelledBy }: TabPanelProps) {
  const [profileVisibility, setProfileVisibility] = useState('public')
  const [showActivity, setShowActivity] = useState(true)

  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      className="space-y-6"
    >
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Privacy settings
      </h2>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="profile-visibility"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Profile visibility
          </label>
          <select
            id="profile-visibility"
            value={profileVisibility}
            onChange={(e) => setProfileVisibility(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="public">Public</option>
            <option value="contacts">Contacts only</option>
            <option value="private">Private</option>
          </select>
        </div>

        <div className="flex items-center justify-between py-3 border-t border-gray-200 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Show activity status</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Let others see when you&apos;re active</p>
          </div>
          <ToggleSwitch
            checked={showActivity}
            onChange={(e) => setShowActivity(e.target.checked)}
            aria-label="Show activity status"
            label={null}
          />
        </div>
      </div>

      <Button variant="primary" onClick={() => alert('Privacy settings saved')}>
        Save privacy settings
      </Button>
    </div>
  )
}

function AppearanceTab({ id, labelledBy }: TabPanelProps) {
  const { theme, setTheme } = useTheme()

  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      className="space-y-6"
    >
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Appearance
      </h2>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="theme"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Theme
          </label>
          <select
            id="theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Choose how the app looks to you. System follows your device preference.
          </p>
        </div>
      </div>

      <Button variant="primary" onClick={() => alert('Appearance saved')}>
        Save appearance
      </Button>
    </div>
  )
}
