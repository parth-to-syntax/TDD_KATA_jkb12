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
    { to: '/discover', label: 'Discover', icon: CalendarDays, end: true },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, end: false },
    { to: '/bookings', label: 'My Bookings', icon: Ticket, end: false },
    ...(user?.role === 'ADMIN'
      ? [{ to: '/admin', label: 'Admin', icon: User, end: false }]
      : []),
  ];

  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1400px] px-4 sm:px-6">
      <div className="flex h-16 items-center justify-between rounded-2xl border border-white/10 bg-[rgba(12,12,12,0.72)] px-4 sm:px-6 backdrop-blur-[20px] shadow-lg shadow-black/40">
        <Link to="/" aria-label="KATA home" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Centered Desktop Navigation */}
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
                  'relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[15px] font-medium transition-colors',
                  isActive
                    ? 'text-[#F5F5F5]'
                    : 'text-[#929292] hover:text-[#F5F5F5]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white/10"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Circular Avatar & Dropdown */}
        <div className="flex items-center gap-2">
          <div className="relative hidden md:block" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((open) => !open)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 text-sm text-[#F5F5F5] transition-colors hover:bg-white/5 cursor-pointer"
            >
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name}
                  className="h-9 w-9 rounded-full object-cover border border-white/15"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#181818] text-xs font-semibold text-[#F5F5F5]">
                  {initial}
                </span>
              )}
              <span className="max-w-[120px] truncate text-sm font-medium text-[#F5F5F5]">
                {user?.name}
              </span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-[#929292] transition-transform duration-150',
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
                  className="absolute right-0 mt-3 w-60 rounded-2xl border border-white/10 bg-[#111111]/95 p-2 backdrop-blur-xl shadow-2xl shadow-black/60"
                >
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                        {user?.name}
                      </p>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#E5E5E5]">
                        {user?.role}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#929292]">
                      {user?.email}
                    </p>
                  </div>

                  <div className="mt-1.5 space-y-1">
                    <Link
                      to="/bookings"
                      onClick={() => setDropdownOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#929292] transition-colors hover:bg-white/10 hover:text-[#F5F5F5]"
                    >
                      <Ticket className="h-4 w-4" />
                      My Bookings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#F5F5F5] transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 text-[#929292]" />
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
            className="inline-flex md:hidden items-center justify-center rounded-full border border-white/10 bg-[#181818] p-2 text-[#F5F5F5] hover:bg-white/10 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-2 rounded-2xl border border-white/10 bg-[#111111]/95 p-4 backdrop-blur-xl md:hidden"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#181818] text-xs font-semibold text-[#F5F5F5]">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-[#929292]">{user?.email}</p>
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
                        'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-white/10 text-[#F5F5F5]'
                          : 'text-[#929292] hover:bg-white/5 hover:text-[#F5F5F5]'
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
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#F5F5F5] hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#929292]" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
