import {
  CalendarDays,
  ChevronDown,
  LogOut,
  Menu,
  ShoppingCart,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    showToast({
      title: 'Signed out',
      description: 'You have been securely logged out.',
      variant: 'info',
    });
    navigate('/login', { replace: true });
  }

  const navItems = [
    { to: '/', label: 'Discover', icon: CalendarDays, end: true },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, end: false },
    { to: '/bookings', label: 'My Bookings', icon: Ticket, end: false },
    ...(user?.role === 'ADMIN'
      ? [{ to: '/admin', label: 'Admin Dashboard', icon: User, end: false }]
      : []),
  ];

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-[#272B30] bg-[#171A1D]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to="/" aria-label="KATA home">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-[#F4EFE6]'
                      : 'text-[#B9C0B5] hover:text-[#F4EFE6]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-[#E66A3D]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden md:block" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((open) => !open)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-xl border border-[#2D3238] bg-[#1E2226] px-3 py-1.5 text-sm text-[#F4EFE6] transition-colors hover:border-[#3D434A] hover:bg-[#24292E] cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E66A3D]/20 text-xs font-bold text-[#E66A3D]">
                {initials}
              </span>
              <span className="max-w-[140px] truncate font-medium">
                {user?.name}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-[#B9C0B5] transition-transform duration-150',
                  dropdownOpen && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#2D3238] bg-[#1E2226] p-2 shadow-2xl shadow-black/60"
                >
                  <div className="border-b border-[#2A2F35] px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#F4EFE6]">
                        {user?.name}
                      </p>
                      <span className="rounded-full bg-[#D7B56D]/15 px-2 py-0.5 text-[11px] font-semibold text-[#D7B56D]">
                        {user?.role}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#B9C0B5]">
                      {user?.email}
                    </p>
                  </div>

                  <div className="mt-1.5 space-y-1">
                    <Link
                      to="/bookings"
                      onClick={() => setDropdownOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#B9C0B5] transition-colors hover:bg-[#262B30] hover:text-[#F4EFE6]"
                    >
                      <Ticket className="h-4 w-4" />
                      My Bookings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#E66A3D] transition-colors hover:bg-[#E66A3D]/10 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden items-center justify-center rounded-xl border border-[#2D3238] bg-[#1E2226] p-2 text-[#F4EFE6] hover:bg-[#262B30] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-[#272B30] bg-[#1A1D21] md:hidden overflow-hidden"
          >
            <div className="space-y-2 px-4 py-4">
              <div className="flex items-center gap-3 rounded-xl bg-[#22262B] px-3 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E66A3D]/20 text-sm font-semibold text-[#E66A3D]">
                  <User className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F4EFE6]">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-[#B9C0B5]">{user?.email}</p>
                </div>
              </div>

              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[#E66A3D]/15 text-[#E66A3D]'
                          : 'text-[#B9C0B5] hover:bg-[#23272C] hover:text-[#F4EFE6]'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#E66A3D] hover:bg-[#E66A3D]/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
