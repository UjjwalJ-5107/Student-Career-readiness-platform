import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  LayoutDashboard, 
  BookOpen, 
  Briefcase, 
  ClipboardCheck, 
  BrainCircuit, 
  CheckSquare, 
  History, 
  Building2, 
  UserCheck, 
  LogOut, 
  Menu, 
  X,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { user, isDemoMode, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
      isActive
        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
    }`;

  const mobileNavLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
    }`;

  const isAdmin = user?.role === 'ADMIN' || user?.email === 'admin@college.edu';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-4 lg:gap-6">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25 group-hover:scale-105 transition-transform flex-shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm sm:text-base tracking-tight text-white">StudentSuccess</span>
                <span className="text-[9px] uppercase font-bold tracking-widest px-1 py-0.2 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-normal hidden sm:block">Blueprint 9-Screen Suite</p>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            <NavLink to="/dashboard" className={navLinkClasses}>
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/academics" className={navLinkClasses}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>Academics</span>
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClasses}>
              <Briefcase className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </NavLink>
            <NavLink to="/assessments" className={navLinkClasses}>
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Diagnostics</span>
            </NavLink>
            <NavLink to="/predictions" className={navLinkClasses}>
              <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Lab</span>
            </NavLink>
            <NavLink to="/action-plan" className={navLinkClasses}>
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Action Plan</span>
            </NavLink>
            <NavLink to="/history" className={navLinkClasses}>
              <History className="w-3.5 h-3.5" />
              <span>History</span>
            </NavLink>
            <NavLink 
              to="/admin" 
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-500/10'
                }`
              }
            >
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Faculty Admin</span>
            </NavLink>
          </nav>
        </div>

        {/* Right Section / Controls */}
        <div className="flex items-center gap-3">
          {/* Showcase Demo Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium bg-slate-800/70 border-slate-700/80">
            {isDemoMode ? (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span className="text-amber-300">Demo Showcase</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-emerald-300">Live API</span>
              </>
            )}
          </div>

          {/* User Profile Pill */}
          <NavLink
            to="/profile"
            className="flex items-center gap-2.5 pl-2 border-l border-slate-800 group"
          >
            <div className="text-right hidden md:block">
              <p className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors leading-tight">
                {user?.name || user?.email?.split('@')[0] || 'Aarav Sharma'}
              </p>
              <p className="text-[10px] text-slate-400">
                {isAdmin ? 'Campus Administrator' : (user?.branch ? `${user.branch.substring(0, 18)}...` : 'Student')}
              </p>
            </div>

            <div className="w-8 h-8 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-300 flex items-center justify-center font-bold text-xs shadow-inner">
              {(user?.name || user?.email || 'A').substring(0, 2).toUpperCase()}
            </div>
          </NavLink>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile / Tablet Full Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-900/98 border-t border-slate-800 px-4 py-4 space-y-1 shadow-2xl animate-fade-in">
          <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Screen 2: Dashboard</span>
          </NavLink>
          <NavLink to="/academics" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <BookOpen className="w-4 h-4" />
            <span>Screen 3: Academic Overview & Trend</span>
          </NavLink>
          <NavLink to="/portfolio" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <Briefcase className="w-4 h-4" />
            <span>Screen 4: Portfolio & Skills</span>
          </NavLink>
          <NavLink to="/assessments" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <ClipboardCheck className="w-4 h-4" />
            <span>Screen 5: Diagnostic Assessments</span>
          </NavLink>
          <NavLink to="/predictions" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            <span>Screen 6: AI Prediction & Explainability Lab</span>
          </NavLink>
          <NavLink to="/action-plan" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <CheckSquare className="w-4 h-4" />
            <span>Screen 7: Action Plan Hub</span>
          </NavLink>
          <NavLink to="/history" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <History className="w-4 h-4" />
            <span>Screen 8: Prediction History</span>
          </NavLink>
          <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <Building2 className="w-4 h-4 text-amber-400" />
            <span>Screen 9: Faculty Admin Analytics</span>
          </NavLink>
          <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClasses}>
            <UserCheck className="w-4 h-4" />
            <span>Profile & Settings</span>
          </NavLink>
        </div>
      )}
    </header>
  );
}
