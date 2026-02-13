import { Outlet, useNavigate } from 'react-router-dom'
import { Navbar } from './Navbar'
import type { UserDropdownItem } from './UserDropdown'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Products', to: '/products' },
  { label: 'Register', to: '/register' },
  { label: 'Categories', to: '/categories' },
  { label: 'Deals', to: '/deals' },
  { label: 'Kanban', to: '/kanban' },
  { label: 'Feed', to: '/feed' },
  { label: 'About', to: '/about' },
]

const USER_DROPDOWN_ITEMS: UserDropdownItem[] = [
  { label: 'My Account', href: '#' },
  { label: 'Orders', href: '#' },
  { label: 'Settings', href: '/settings' },
  { label: 'Sign out', onClick: () => alert('Signed out') },
]

export function Layout() {
  const navigate = useNavigate()

  const handleSearch = (query: string) => {
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <Navbar
        logo={<span className="text-blue-600">Shop</span>}
        logoTo="/"
        items={NAV_ITEMS}
        searchPlaceholder="Search products..."
        onSearch={handleSearch}
        user={{
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=User',
          name: 'Alex Rivera',
          items: USER_DROPDOWN_ITEMS,
        }}
      />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
