import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Scissors,
  Images,
  Star,
  Inbox,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { BRAND_ASSETS } from '../../config/assets.js';
import { resolveMediaUrl } from '../../config/env.js';

const SIDEBAR_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/business', label: 'Business Profile', icon: Building2 },
  { to: '/admin/services', label: 'Services', icon: Scissors },
  { to: '/admin/my-works', label: 'My Works', icon: Images },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox },
  { to: '/admin/chat', label: 'Chat', icon: MessageSquare },
];

const BREADCRUMB_MAP = {
  '/admin/dashboard': 'Dashboard',
  '/admin/business': 'Business Profile',
  '/admin/services': 'Services',
  '/admin/services/create': 'Create Service',
  '/admin/my-works': 'My Works',
  '/admin/reviews': 'Reviews',
  '/admin/inquiries': 'Inquiries',
  '/admin/chat': 'Chat',
};

function getCurrentLabel(pathname) {
  if (BREADCRUMB_MAP[pathname]) return BREADCRUMB_MAP[pathname];
  if (pathname.startsWith('/admin/services/edit/')) return 'Edit Service';
  if (pathname.startsWith('/admin/inquiries/')) return 'Inquiry Details';
  return 'Admin';
}

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const { business } = useBusiness();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSidebarOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const logoSrc = business?.profileImage ? resolveMediaUrl(business.profileImage) : BRAND_ASSETS.logo;
  const pageTitle = getCurrentLabel(location.pathname);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#24161A] text-[#F6F0E8]">
      <div className="h-[68px] px-5 flex items-center justify-between border-b border-[#3F2A30]">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <img
            src={logoSrc}
            alt="Paaru's logo"
            className="h-9 w-9 rounded-full object-cover bg-white border border-[#C8A45D]/50 shrink-0"
          />
          <span className="font-serif text-lg font-semibold text-white truncate">
            Paaru&apos;s Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-[#D9CCD0] hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#5A1221] text-white'
                  : 'text-[#D9CCD0] hover:bg-[#331F25] hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-[#3F2A30] space-y-1">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm text-[#D9CCD0] hover:bg-[#331F25] hover:text-white transition-colors"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm text-[#E2C992] hover:bg-[#331F25] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F5F1] text-[#24161A]">
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#24161A]/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[68px] bg-white border-b border-[#E4D8CA] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#24161A] hover:bg-[#F6F0E8] rounded-sm cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#826D73]">Admin</span>
              <span className="hidden sm:inline text-[#C8B8A6]" aria-hidden="true">/</span>
              <span className="font-semibold text-[#24161A] truncate">{pageTitle}</span>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-sm hover:bg-[#F6F0E8] transition-colors cursor-pointer"
              aria-expanded={profileOpen}
            >
              <span className="h-8 w-8 rounded-full bg-[#5A1221] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {(admin?.name || admin?.email || 'A').charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:block text-left min-w-0">
                <span className="block text-xs font-semibold text-[#24161A] truncate max-w-[140px]">
                  {admin?.name || 'Administrator'}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#5F4B51]" aria-hidden="true" />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-1.5 w-56 bg-white border border-[#E4D8CA] rounded-sm shadow-lg py-1.5 z-40">
                <div className="px-4 py-2 border-b border-[#E4D8CA]">
                  <p className="text-xs font-semibold text-[#24161A] truncate">
                    {admin?.name || 'Administrator'}
                  </p>
                  <p className="text-xs text-[#5F4B51] truncate">{admin?.email || ''}</p>
                </div>
                <Link
                  to="/admin/business"
                  className="block px-4 py-2 text-sm text-[#24161A] hover:bg-[#F6F0E8]"
                >
                  Business Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
