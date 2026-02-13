import { useEffect, useState } from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { UserDropdown } from './UserDropdown'
import { MobileMenu } from './MobileMenu'
import type { UserDropdownItem } from './UserDropdown'

export interface NavItem {
  label: string
  to: string
}

export interface NavbarProps {
  /** Logo URL or text */
  logo: React.ReactNode
  /** Logo link (route path) */
  logoTo?: string
  /** Navigation menu items */
  items: NavItem[]
  /** Search placeholder text */
  searchPlaceholder?: string
  /** Callback when search is submitted */
  onSearch?: (query: string) => void
  /** User dropdown props */
  user: {
    avatar: string
    name: string
    items: UserDropdownItem[]
  }
}

const navLinkBase =
  'relative py-1 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-blue-600 dark:after:bg-blue-400 after:transition-all after:duration-200'
const navLinkActive =
  'text-blue-600 dark:text-blue-400 after:w-full'
const navLinkInactive =
  'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:after:w-full'

const mobileNavLinkBase = 'text-lg font-medium transition-colors'
const mobileNavLinkActive = 'text-blue-600 dark:text-blue-400 font-semibold'
const mobileNavLinkInactive = 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
    </svg>
  )
}

export function Navbar({
  logo,
  logoTo = '/',
  items,
  searchPlaceholder = 'Search...',
  onSearch,
  user,
}: NavbarProps) {
  const [searchParams] = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '')

  useEffect(() => {
    setSearchQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // Initial check
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch?.(searchQuery)
  }

  const navContent = (
    <>
      <nav className="flex flex-col gap-6" aria-label="Mobile navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${mobileNavLinkBase} ${isActive ? mobileNavLinkActive : mobileNavLinkInactive}`
            }
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          aria-label="Search"
        />
        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 shrink-0"
          aria-label="Search"
        >
          <SearchIcon className="size-5" />
          Search
        </button>
      </form>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <UserDropdown avatar={user.avatar} name={user.name} items={user.items} />
      </div>
    </>
  )

  return (
    <>
      <header
        className={`sticky top-0 z-30 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-sm'
            : 'bg-white dark:bg-gray-900'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <NavLink
              to={logoTo}
              className="flex shrink-0 items-center text-xl font-bold text-gray-900 dark:text-white transition-opacity hover:opacity-80"
            >
              {logo}
            </NavLink>

            {/* Desktop: Nav items */}
            <nav className="hidden lg:flex lg:items-center lg:gap-8" aria-label="Main navigation">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
                  }
                  end={item.to === '/'}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop: Search */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4 gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                aria-label="Search"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 shrink-0"
                aria-label="Search"
              >
                <SearchIcon className="size-5" />
                Search
              </button>
            </form>

            {/* Desktop: User dropdown */}
            <div className="hidden lg:block">
              <UserDropdown avatar={user.avatar} name={user.name} items={user.items} />
            </div>

            {/* Mobile: Hamburger */}
            <div className="flex lg:hidden">
              <MobileMenu
                isOpen={mobileOpen}
                onToggle={() => setMobileOpen((prev) => !prev)}
                onClose={() => setMobileOpen(false)}
              >
                {navContent}
              </MobileMenu>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
