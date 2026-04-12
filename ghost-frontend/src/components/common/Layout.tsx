import { NavLink, Outlet } from 'react-router-dom';
import ConnectWallet from '@/components/wallet/ConnectWallet';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/lend', label: 'Lend' },
  { to: '/borrow', label: 'Borrow' },
  { to: '/loans', label: 'Loans' },
  { to: '/operator', label: 'Operator' },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-surface-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="text-2xl">👻</span>
              <span className="text-xl font-bold">
                <span className="text-phantom-green">GHOST</span>
              </span>
            </div>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    clsx(
                      'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-phantom-green/10 text-phantom-green'
                        : 'text-ghost-400 hover:text-white hover:bg-surface-lighter',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Wallet */}
            <ConnectWallet />
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      <nav className="md:hidden flex overflow-x-auto border-b border-surface-border bg-surface px-4 gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              clsx(
                'px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'text-phantom-green border-b-2 border-phantom-green'
                  : 'text-ghost-400',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border py-6 text-center text-ghost-600 text-xs">
        GHOST Finance — Privacy-preserving lending on Midnight Network
      </footer>
    </div>
  );
}
