import { useEffect } from 'react'

export interface MobileMenuProps {
  /** Whether the menu is open */
  isOpen: boolean
  /** Callback when hamburger is clicked (toggle) */
  onToggle: () => void
  /** Callback when menu should close (backdrop, escape) */
  onClose: () => void
  /** Menu content (nav links, search, etc.) */
  children: React.ReactNode
}

export function MobileMenu({ isOpen, onToggle, onClose, children }: MobileMenuProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleEscape)
    }
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', handleEscape)
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
  }, [isOpen, onClose])

  return (
    <>
      {/* Hamburger button */}
      <button
        type="button"
        onClick={onToggle}
        className="relative z-[60] flex size-10 flex-col items-center justify-center gap-1.5 rounded-lg lg:hidden focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
      >
        <span
          className={`block h-0.5 w-6 bg-gray-700 dark:bg-gray-300 transition-all duration-300 ${
            isOpen ? 'translate-y-2 rotate-45' : ''
          }`}
        />
        <span
          className={`block h-0.5 w-6 bg-gray-700 dark:bg-gray-300 transition-all duration-300 ${
            isOpen ? 'opacity-0 scale-0' : ''
          }`}
        />
        <span
          className={`block h-0.5 w-6 bg-gray-700 dark:bg-gray-300 transition-all duration-300 ${
            isOpen ? '-translate-y-2 -rotate-45' : ''
          }`}
        />
      </button>

      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden
      />

      {/* Slide-in panel */}
      <div
        id="mobile-menu"
        className={`fixed right-0 top-0 z-50 h-full w-[min(100vw-4rem,320px)] max-w-sm bg-white dark:bg-gray-900 shadow-xl lg:hidden transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex flex-col gap-6 pt-20 pb-8 px-6 overflow-y-auto h-full">
          {children}
        </div>
      </div>
    </>
  )
}
