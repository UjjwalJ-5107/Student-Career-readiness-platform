import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import nightStudyBg from '../assets/background1.webp';
import {
  GraduationCap,
  ArrowRight,
  Lock,
  Mail,
  User,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const inputClass =
  'login-input w-full bg-[#0A0F1E]/75 border border-white/15 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 transition-colors';

const selectClass =
  'login-select w-full bg-[#0F172A] border border-white/15 rounded-lg px-3 py-2 text-xs text-white transition-colors';

export default function Login() {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    branch: 'Computer Science & Engineering',
    batch: '2022-2026',
    semester: 6,
  });

  const { login, register, loginDemo, loginDemoAdmin } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      success('Logged in successfully!');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      const msg =
        err.response?.data?.message ||
        'Invalid email or password, or backend is not reachable.';
      setErrorMessage(msg);
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!registerData.name || !registerData.email || !registerData.password) {
      setErrorMessage('Please complete all required fields.');
      return;
    }

    setLoading(true);
    try {
      await register({
        ...registerData,
        semester: Number(registerData.semester),
      });
      success('Student account registered successfully!');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Registration error:', err);
      const msg =
        err.response?.data?.message ||
        'Registration failed. Check your details or server connectivity.';
      setErrorMessage(msg);
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    loginDemo();
    success('Logged in with Blueprint Page 9 Showcase Student profile!');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div
      className="relative min-h-screen flex items-center text-white"
      style={{
        backgroundImage: `url(${nightStudyBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Subtle dark overlay gradient for legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(10, 15, 30, 0.42), rgba(10, 15, 30, 0.85))',
        }}
      />

      {/* Content Layout */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 py-10 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Hero Editorial Section */}
        <div className="lg:col-span-7 flex flex-col lg:min-h-[540px]">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1E3A8A] border border-white/15 text-white">
              <GraduationCap className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">
              StudentSuccess
            </span>
          </div>

          <div className="max-w-lg mt-6 lg:mt-8">
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.12] tracking-tight text-white">
              A quieter way to measure readiness.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-200 max-w-md">
              Academic trends, technical skills, and clear next steps — organized in one workspace so students and faculty can plan with confidence.
            </p>
          </div>

          <p className="hidden lg:block mt-auto pt-8 text-xs text-slate-300/80 max-w-sm">
            Built for campus readiness tracking with Spring Boot and a lightweight scoring service.
          </p>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[410px] rounded-xl bg-[#0A0F1E]/80 backdrop-blur-md border border-white/15 p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-serif text-2xl leading-tight text-white tracking-tight">
                {activeTab === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Sign in to your career readiness workspace.
              </p>
            </div>

            <div className="flex gap-1 mb-5 border-b border-white/15">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMessage('');
                }}
                className={`pb-2.5 px-1 mr-4 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                  activeTab === 'login'
                    ? 'border-white text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setErrorMessage('');
                }}
                className={`pb-2.5 px-1 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                  activeTab === 'register'
                    ? 'border-white text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Register
              </button>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/70 border border-red-400/30 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#1E3A8A] hover:bg-[#2345a3] border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={registerData.name}
                      onChange={(e) =>
                        setRegisterData({ ...registerData, name: e.target.value })
                      }
                      placeholder="Aarav Sharma"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    College email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={registerData.email}
                      onChange={(e) =>
                        setRegisterData({ ...registerData, email: e.target.value })
                      }
                      placeholder="student@college.edu"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={registerData.password}
                      onChange={(e) =>
                        setRegisterData({ ...registerData, password: e.target.value })
                      }
                      placeholder="Min. 6 characters"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-200 mb-1.5">
                      Branch
                    </label>
                    <select
                      value={registerData.branch}
                      onChange={(e) =>
                        setRegisterData({ ...registerData, branch: e.target.value })
                      }
                      className={selectClass}
                    >
                      <option value="Computer Science & Engineering">CSE</option>
                      <option value="Information Technology">IT</option>
                      <option value="Electronics & Communication">ECE</option>
                      <option value="Mechanical Engineering">ME</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-200 mb-1.5">
                      Semester
                    </label>
                    <select
                      value={registerData.semester}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          semester: Number(e.target.value),
                        })
                      }
                      className={selectClass}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#1E3A8A] hover:bg-[#2345a3] border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Create account</span>
                  )}
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-white/15">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] text-slate-300">Quick credentials</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('aarav.sharma@college.edu');
                    setPassword('Student@123');
                    setActiveTab('login');
                  }}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  Fill student
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@college.edu');
                    setPassword('Admin@123');
                    setActiveTab('login');
                  }}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  Fill admin
                </button>
              </div>

              <p className="text-[11px] text-slate-300 mt-3.5 mb-2">Demo mode</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  Student demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loginDemoAdmin();
                    navigate('/admin', { replace: true });
                  }}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  Admin demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
