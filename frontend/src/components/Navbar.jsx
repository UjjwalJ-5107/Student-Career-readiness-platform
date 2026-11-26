import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  SlidersHorizontal,
  CheckSquare,
  History,
  Building2,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

export default function Navbar() {
  const { user, isDemoMode, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] font-semibold'
        : 'text-[#52525B] hover:text-[#18181B] hover:bg-zinc-100'
    }`;

  const mobileNavLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] font-semibold'
        : 'text-[#52525B] hover:text-[#18181B] hover:bg-zinc-100'
    }`;

  const isAdmin = user?.role === 'ADMIN' || user?.email === 'admin@college.edu';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E4E4E7] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Brand & Desktop Navigation */}
        <div className="flex items-center gap-4 min-w-0">
          <NavLink to="/dashboard" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-[#1E3A8A] flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="font-semibold text-sm tracking-tight text-[#18181B]">
              StudentSuccess
            </span>
          </NavLink>

          <nav className="hidden xl:flex items-center gap-0.5 flex-shrink-0">
            <NavLink to="/dashboard" className={navLinkClasses}>
              <LayoutDashboard className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Overview</span>
            </NavLink>
            <NavLink to="/academics" className={navLinkClasses}>
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Academics</span>
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClasses}>
              <Briefcase className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Portfolio</span>
            </NavLink>
            <NavLink to="/assessments" className={navLinkClasses}>
              <ClipboardCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Assessments</span>
            </NavLink>
            <NavLink to="/predictions" className={navLinkClasses}>
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Forecasts</span>
            </NavLink>
            <NavLink to="/action-plan" className={navLinkClasses}>
              <CheckSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Action Plan</span>
            </NavLink>
            <NavLink to="/history" className={navLinkClasses}>
              <History className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>History</span>
            </NavLink>
            <NavLink to="/admin" className={navLinkClasses}>
              <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Faculty</span>
            </NavLink>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E4E4E7] text-[11px] font-medium bg-[#F8F9FA] text-[#52525B]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isDemoMode ? 'bg-zinc-400' : 'bg-[#15803D]'
              }`}
            />
            <span>{isDemoMode ? 'Demo' : 'Live'}</span>
          </div>

          <NavLink
            to="/profile"
            className="flex items-center gap-2 pl-2.5 border-l border-[#E4E4E7] group"
          >
            <div className="text-right hidden md:block max-w-[130px]">
              <p className="text-xs font-semibold text-[#18181B] leading-tight truncate group-hover:text-[#1E3A8A] transition-colors">
                {user?.name || user?.email?.split('@')[0] || 'Aarav Sharma'}
              </p>
              <p className="text-[11px] text-[#52525B] truncate">
                {isAdmin ? 'Administrator' : user?.branch ? user.branch : 'Student'}
              </p>
            </div>

            <div className="w-7 h-7 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center font-semibold text-[11px]">
              {(user?.name || user?.email || 'A').substring(0, 2).toUpperCase()}
            </div>
          </NavLink>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md text-[#52525B] hover:text-[#B91C1C] hover:bg-red-50 transition-colors"
            title="Sign out"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 rounded-md text-[#52525B] hover:text-[#18181B] hover:bg-zinc-100 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-[#E4E4E7] px-4 py-3 space-y-1">
          <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <LayoutDashboard className="w-4 h-4" strokeWidth={1.75} />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/academics" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <BookOpen className="w-4 h-4" strokeWidth={1.75} />
            <span>Academics</span>
          </NavLink>
          <NavLink to="/portfolio" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <Briefcase className="w-4 h-4" strokeWidth={1.75} />
            <span>Portfolio & Skills</span>
          </NavLink>
          <NavLink to="/assessments" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <ClipboardCheck className="w-4 h-4" strokeWidth={1.75} />
            <span>Assessments</span>
          </NavLink>
          <NavLink to="/predictions" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
            <span>Forecasts & Drivers</span>
          </NavLink>
          <NavLink to="/action-plan" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
            <span>Action Plan</span>
          </NavLink>
          <NavLink to="/history" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <History className="w-4 h-4" strokeWidth={1.75} />
            <span>Forecast History</span>
          </NavLink>
          <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <Building2 className="w-4 h-4" strokeWidth={1.75} />
            <span>Faculty Overview</span>
          </NavLink>
          <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <User className="w-4 h-4" strokeWidth={1.75} />
            <span>Profile & Settings</span>
          </NavLink>
        </div>
      )}
    </header>
  );
}
