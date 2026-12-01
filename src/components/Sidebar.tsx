import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Scale, 
  LayoutDashboard, 
  FileText, 
  UploadCloud, 
  ListOrdered, 
  BarChart3, 
  Printer, 
  Settings, 
  Globe, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const { user, logout, cases, openExplainer } = useCaseContext();
  const navigate = useNavigate();
  const location = useLocation();

  const highPriorityCount = cases.filter(
    (c) => c.inCustody || (c.yearsPending >= 5) || c.statutesDetected.some(s => /302|POCSO|Rape|307/i.test(s))
  ).length;

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/cases', label: 'Case Repository', icon: FileText, count: cases.length },
    { to: '/queue', label: 'Priority Cause List', icon: ListOrdered, badge: highPriorityCount > 0 ? `${highPriorityCount} urgent` : undefined },
    { to: '/upload', label: 'OCR Docket Ingest', icon: UploadCloud },
    { to: '/analytics', label: 'Court Analytics', icon: BarChart3 },
    { to: '/report', label: 'Formal Reports', icon: Printer },
    { to: '/settings', label: 'Bench Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`no-print fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out bg-court-900 border-r border-court-800 flex flex-col justify-between text-white ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Branding Section */}
      <div>
        <div className="flex items-center justify-between px-4 h-16 border-b border-court-800">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-court-950 shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
              <Scale className="w-6 h-6 stroke-[2.2]" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                  Justice<span className="text-amber-400 font-black">Flow</span>
                </span>
                <span className="text-[10px] text-court-400 font-medium tracking-wider uppercase">
                  Judicial Intelligence
                </span>
              </div>
            )}
          </NavLink>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-court-400 hover:text-white hover:bg-court-800 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Institution Badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-court-800/60 border border-court-700/60 flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-court-200 truncate">
                High Court of Judicature
              </p>
              <p className="text-[10px] text-court-400 font-mono truncate">
                Principal Registry Div.
              </p>
            </div>
          </div>
        )}

        {/* Navigation links */}
        <nav className="p-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to || (item.to === '/cases' && location.pathname.startsWith('/cases/'));

            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group relative ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                    : 'text-court-300 hover:text-white hover:bg-court-800/70'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-amber-400' : 'text-court-400 group-hover:text-court-200'}`} />
                {!collapsed && (
                  <span className="truncate flex-1">{item.label}</span>
                )}
                {!collapsed && item.count !== undefined && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-court-800 text-court-300 border border-court-700/60">
                    {item.count}
                  </span>
                )}
                {!collapsed && item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider bg-red-950/80 text-red-400 border border-red-800/80 animate-pulse">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2 my-2 border-t border-court-800/80" />

          <button
            onClick={() => openExplainer('pillars')}
            title={collapsed ? "How Priority Works" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/30 transition-all ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Scale className="w-4 h-4 text-amber-400 flex-shrink-0" />
            {!collapsed && <span className="truncate">How Priority Works</span>}
          </button>

          <NavLink
            to="/"
            title={collapsed ? "Public Portal" : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-court-400 hover:text-white hover:bg-court-800/50 transition-all ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Globe className="w-4 h-4 flex-shrink-0 text-court-400" />
            {!collapsed && <span className="truncate">Public Landing Page</span>}
          </NavLink>
        </nav>
      </div>

      {/* Bottom User Profile & Status */}
      <div className="p-3 border-t border-court-800 bg-court-950/40">
        {!collapsed && (
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-semibold text-emerald-400 uppercase tracking-wider">
                e-Courts Synchronized
              </span>
            </div>
            <ShieldCheck className="w-3.5 h-3.5 text-court-400" />
          </div>
        )}

        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center flex-col' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-court-800 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-xs flex-shrink-0">
            {user?.name ? user.name.split(' ').map((n) => n[0]).join('').substring(0, 2) : 'JU'}
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user?.name ?? 'Judicial Officer'}</p>
              <p className="text-[10px] text-court-400 truncate">{user?.role ?? 'Court Administrator'}</p>
            </div>
          )}

          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 rounded-lg text-court-400 hover:text-red-400 hover:bg-court-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

