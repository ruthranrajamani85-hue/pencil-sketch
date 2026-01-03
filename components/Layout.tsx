
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <span className="text-white font-bold italic">R</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">RuthranSketchify</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-black transition-colors">How it works</a>
            <a href="#" className="hover:text-black transition-colors">Pricing</a>
            <a href="#" className="hover:text-black transition-colors">Privacy</a>
          </nav>
          <button className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all">
            Get Pro
          </button>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
              <h2 className="text-lg font-bold">RuthranSketchify</h2>
              <p className="text-sm text-slate-500 mt-1">Transforming photos into timeless art.</p>
            </div>
            <div className="flex gap-8 text-sm text-slate-600">
              <a href="#" className="hover:underline">Terms</a>
              <a href="#" className="hover:underline">Privacy</a>
              <a href="#" className="hover:underline">Support</a>
            </div>
            <div className="text-sm text-slate-400">
              © 2024 RuthranSketchify. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
