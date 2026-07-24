import React from 'react';
import ConverterCard from './components/ConverterCard';
import FeaturesGrid from './components/FeaturesGrid';
import { Layers } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-x-hidden">
      {/* Navigation */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-10 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">StreamVault</span>
        </div>
        <div className="hidden sm:flex items-center gap-8 text-sm font-medium text-slate-500">
          <a href="#" className="hover:text-indigo-600 transition-colors">Features</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Supported Sites</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">API</a>
          <button className="px-4 py-2 bg-slate-900 text-white rounded-md text-xs font-bold">MY LIBRARY</button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-20 py-16 space-y-12 max-w-6xl mx-auto w-full">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Ultra-Fast Media Conversion
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Instantly convert any media URL to high-quality MP3 or MP4 formats. 
            Download locally or sync directly to your favorite cloud storage provider.
          </p>
        </div>

        <ConverterCard />
      </main>

      <FeaturesGrid />

      {/* Footer */}
      <footer className="h-12 bg-white border-t border-slate-200 flex items-center justify-between px-6 md:px-10 text-[11px] font-medium text-slate-400 shrink-0">
        <div className="flex gap-4 md:gap-6 uppercase tracking-wider">
          <span>Nodes: 24 Online</span>
          <span className="hidden sm:inline">Latency: 12ms</span>
          <span>Uptime: 99.9%</span>
        </div>
        <div className="uppercase tracking-wider">
          &copy; {new Date().getFullYear()} StreamVault Technologies Inc.
        </div>
      </footer>
    </div>
  );
}
