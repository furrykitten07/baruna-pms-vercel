
import React from 'react';

interface NavbarProps {
  onHome: () => void;
  onStats: () => void;
  onTracking: () => void;
  onCrew: () => void;
  onSystem: () => void;
  activeView: 'dashboard' | 'stats' | 'detail' | 'tracking' | 'crew' | 'system';
  watchlistCount?: number;
}

const Navbar: React.FC<NavbarProps> = ({ 
  onHome, onStats, onTracking, onCrew, onSystem, activeView, watchlistCount = 0 
}) => {
  return (
    <nav className="bg-white border-b border-blue-50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={onHome}>
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-200 group-hover:bg-blue-600 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none uppercase">Bahtera Adhiguna</h1>
              <p className="text-[10px] text-blue-500 font-black uppercase tracking-[0.2em] mt-0.5">PMS MONITORING</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <button onClick={onHome} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeView === 'dashboard' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-500'}`}>Dashboard</button>
            <button onClick={onStats} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeView === 'stats' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-500'}`}>Stats</button>
            <button onClick={onTracking} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeView === 'tracking' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-500'}`}>Lifecycle</button>
            
            <button onClick={onCrew} className="relative group">
              <span className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeView === 'crew' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-500'}`}>Personnel</span>
              {watchlistCount > 0 && (
                <span className="absolute -top-3 -right-3 flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-[9px] text-white font-black items-center justify-center border-2 border-white">
                    {watchlistCount}
                  </span>
                </span>
              )}
            </button>

            <div className="h-6 w-px bg-slate-100 mx-2"></div>

            <button onClick={onSystem} className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeView === 'system' ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-500'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              System
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
