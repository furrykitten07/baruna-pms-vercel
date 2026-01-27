
import React, { useRef } from 'react';

interface SettingsViewProps {
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  shipsCount: number;
  logsCount: number;
  crewCount: number;
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  onExport, onImport, onReset, shipsCount, logsCount, crewCount 
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const updates = [
    {
      version: '1.7',
      date: 'Latest',
      timestamp: '27 Januari 2026, 15:00 WIB',
      points: [
        'Organized Personnel into 3 distinct tabs (Fleet, Office, Watchlist).',
        'Strict Hierarchy Sorting for Office Staff (Direktur Utama priority).',
        'Enabled editing crew directly from the Watchlist tab.',
        'Added nautically themed icons for Captain, CO, and CE roles.',
        'Implemented "Safety Lock" confirmation for Cloud Reset.',
        'Added notification bubbles for expiring contracts on tab buttons.'
      ]
    },
    {
      version: '1.6',
      date: 'Stable',
      timestamp: '23 Januari 2026, 12:45 WIB',
      points: [
        'Implemented Executive Hierarchy Styling (Director, VP, Manager variants).',
        'Added Sub-Menu Tabs in Personnel.',
        'Strict PIC/Superintendent selection logic in Crew Form.',
        'Hierarchy-based color coding for Office Staff pool.'
      ]
    }
  ];

  const handleSecureReset = () => {
    const confirmation = prompt("PERINGATAN: Tindakan ini akan menghapus SEMUA data kapal, log, dan personel.\n\nKetik 'aku-mau-apus-data' untuk melanjutkan:");
    if (confirmation === 'aku-mau-apus-data') {
      onReset();
    } else {
      alert("Reset dibatalkan. Kata kunci tidak cocok.");
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-700 space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">System Settings</h2>
          <p className="text-slate-500 mt-2 font-medium">Core engine and database synchronization control.</p>
        </div>
        <div className="px-6 py-4 bg-emerald-50 border border-emerald-100 rounded-[2rem] flex items-center gap-4 shadow-sm shadow-emerald-50">
           <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg animate-pulse"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>
           <div><p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">Cloud Status</p><p className="text-xs font-black text-emerald-800 mt-1 uppercase">Synchronized OK</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all group">
           <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-inner"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></div>
           <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Backup</h3>
           <p className="text-[10px] text-slate-400 font-bold mt-2 leading-relaxed uppercase tracking-widest">Download full fleet JSON backup.</p>
           <button onClick={onExport} className="w-full mt-10 py-5 bg-blue-500 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-600 transition-all active:scale-95">Download JSON</button>
        </div>
        <div className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all group">
           <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-indigo-500 group-hover:text-white transition-all shadow-inner"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg></div>
           <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Restore</h3>
           <p className="text-[10px] text-slate-400 font-bold mt-2 leading-relaxed uppercase tracking-widest">Override cloud with local data.</p>
           <input type="file" ref={fileRef} className="hidden" accept=".json" onChange={e => e.target.files?.[0] && onImport(e.target.files[0])} />
           <button onClick={() => fileRef.current?.click()} className="w-full mt-10 py-5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Upload & Sync</button>
        </div>
        <div className="p-8 bg-white border border-red-50 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all group">
           <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-red-500 group-hover:text-white transition-all shadow-inner"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></div>
           <h3 className="text-xl font-black text-red-600 tracking-tight uppercase">Reset Cloud</h3>
           <p className="text-[10px] text-slate-400 font-bold mt-2 leading-relaxed uppercase tracking-widest">Permanently clear all cloud records.</p>
           <button onClick={handleSecureReset} className="w-full mt-10 py-5 border-2 border-red-500 text-red-500 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-red-500 hover:text-white transition-all active:scale-95">Secure Reset</button>
        </div>
      </div>

      <div className="p-12 bg-slate-900 rounded-[4rem] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-[80px]"></div>
        <div className="relative">
          <h4 className="text-xl font-black uppercase tracking-[0.2em] mb-12 flex items-center gap-4">Fleet Data Summary <div className="flex-grow h-px bg-white/10"></div></h4>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
             <div className="space-y-1"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Units</p><p className="text-4xl font-black">{shipsCount}</p></div>
             <div className="space-y-1"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Maintenance Logs</p><p className="text-4xl font-black">{logsCount}</p></div>
             <div className="space-y-1"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Personnel</p><p className="text-4xl font-black">{crewCount}</p></div>
             <div className="space-y-1"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Engine Version</p><p className="text-4xl font-black text-blue-500">1.7</p></div>
          </div>

          <div className="mt-20">
            <h4 className="text-[11px] font-black uppercase tracking-[0.4em] mb-8 text-blue-400">Release Information & Changelogs</h4>
            <div className="space-y-8">
              {updates.map((upd) => (
                <div key={upd.version} className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5">
                   <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-black text-white">v{upd.version}</span>
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${upd.date === 'Latest' ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-400'}`}>{upd.date} Build</span>
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 italic">{upd.timestamp}</span>
                   </div>
                   <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {upd.points.map((p, i) => (
                       <li key={i} className="flex items-center gap-3 text-xs font-medium text-slate-400 italic">
                         <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></div>
                         {p}
                       </li>
                     ))}
                   </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
