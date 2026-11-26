import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 text-center">
      <p className="font-serif text-5xl text-[#1E3A8A] mb-3">404</p>
      <h1 className="text-lg font-semibold text-[#18181B] mb-2">Page not found</h1>
      <p className="text-sm text-zinc-500 max-w-sm mb-6">
        The requested screen does not exist or has been relocated.
      </p>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172e6e] text-white font-semibold text-xs transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
}
