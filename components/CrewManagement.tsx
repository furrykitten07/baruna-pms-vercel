
import React, { useState } from 'react';
import { Ship, ShipCrew, ShipType, OfficePersonnel, OfficeRole } from '../types';

interface CrewManagementProps {
  ships: Ship[];
  crew: ShipCrew[];
  officeStaff: OfficePersonnel[];
  onAddCrew: () => void;
  onAddOffice: () => void;
  onEditCrew: (crew: ShipCrew) => void;
  onEditOffice: (office: OfficePersonnel) => void;
  onDeleteCrew: (id: string) => void;
  onDeleteOffice: (id: string) => void;
}

const ROLE_PRIORITY: Record<string, number> = {
  'Direktur Utama': 1,
  'Direktur Keuangan': 2,
  'Direktur Operasi': 3,
  'Direktur Perencanaan dan Niaga': 4,
  'Manager Pemeliharaan': 5,
  'Manager Logistik': 5,
  'Manager Sertifikasi dan K3': 5,
  'Manager RenDal': 5,
  'VP RenDalHar': 6,
  'Superintendent': 7,
  'PIC': 8,
  'Crewing': 9
};

const CrewManagement: React.FC<CrewManagementProps> = ({ 
  ships, crew, officeStaff, onAddCrew, onAddOffice, onEditCrew, onEditOffice, onDeleteCrew, onDeleteOffice 
}) => {
  const [activeTab, setActiveTab] = useState<'fleet' | 'office' | 'watchlist'>('fleet');
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  const togglePassword = (id: string, role: string) => {
    const key = `${id}-${role}`;
    setShowPasswordMap(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Email copied to clipboard!');
  };

  const calculateRemainingDays = (signOffDate: string) => {
    if (!signOffDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(signOffDate);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getRoleTheme = (role: string) => {
    if (role.startsWith('Direktur')) return { color: 'amber', icon: 'bg-amber-500 shadow-amber-100', border: 'border-amber-200 bg-amber-50/20' };
    if (role === 'VP RenDalHar') return { color: 'purple', icon: 'bg-purple-500 shadow-purple-100', border: 'border-purple-200 bg-purple-50/20' };
    if (role.startsWith('Manager')) return { color: 'blue', icon: 'bg-blue-500 shadow-blue-100', border: 'border-blue-200 bg-blue-50/20' };
    if (role === 'Superintendent') return { color: 'emerald', icon: 'bg-emerald-500 shadow-emerald-100', border: 'border-emerald-200 bg-emerald-50/20' };
    if (role === 'PIC') return { color: 'rose', icon: 'bg-rose-500 shadow-rose-100', border: 'border-rose-200 bg-rose-50/20' };
    return { color: 'slate', icon: 'bg-slate-500 shadow-slate-100', border: 'border-slate-200 bg-slate-50/20' };
  };

  const getPersonnelIcon = (title: string) => {
    if (title === 'Captain') return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15a3 3 0 100-6 3 3 0 000 6z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 18a5 5 0 10-2 0m-2-12a5 5 0 1110 0 5 5 0 01-10 0z" /></svg>
    );
    if (title === 'Chief Officer') return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
    );
    if (title === 'Chief Engineer') return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
    );
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
    );
  };

  const PersonnelTile = ({ title, name, email, password, roleKey, id, theme, signOn, signOff, shipName }: any) => {
    const isPassVisible = !!showPasswordMap[`${id}-${roleKey}`];
    const remainingDays = calculateRemainingDays(signOff);
    const roleTheme = getRoleTheme(title);
    
    let statusBorder = theme === 'office' ? roleTheme.border : "border-slate-100";
    let statusText = "text-slate-400";
    let bgPulse = "";

    if (remainingDays !== null) {
      if (remainingDays <= 20) {
        statusBorder = "border-red-200 bg-red-50/30";
        statusText = "text-red-500";
        bgPulse = "animate-blink-red";
      } else if (remainingDays <= 50) {
        statusBorder = "border-orange-200 bg-orange-50/30";
        statusText = "text-orange-500";
      }
    }

    return (
      <div className={`p-5 rounded-[2.2rem] border transition-all duration-500 group/tile flex flex-col hover:shadow-2xl hover:-translate-y-1 ${statusBorder} bg-white`}>
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 min-w-0">
            <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${theme === 'office' ? `text-${roleTheme.color}-500` : 'text-slate-400'}`}>{title}</p>
            <h5 className="text-[14px] font-black text-slate-800 truncate">{name || 'N/A'}</h5>
            {shipName && <p className="text-[9px] font-bold text-blue-500 uppercase tracking-widest mb-1">{shipName}</p>}
            <div className="flex items-center gap-2 group/email">
              <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5">{email || 'no-email'}</p>
              {email && (
                <button onClick={() => copyToClipboard(email)} className="opacity-0 group-hover/email:opacity-100 transition-opacity text-blue-500 hover:text-blue-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
                </button>
              )}
            </div>
          </div>
          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-white transition-transform duration-500 group-hover/tile:rotate-[-12deg] ${theme === 'office' ? roleTheme.icon : 'bg-blue-500 shadow-blue-100'} shadow-lg`}>
             {getPersonnelIcon(title)}
          </div>
        </div>

        {signOn && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100/50">
              <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Sign On</p>
              <p className="text-[9px] font-bold text-slate-700">{signOn}</p>
            </div>
            <div className={`p-2 rounded-xl border ${remainingDays !== null && remainingDays <= 20 ? 'bg-red-100/50 border-red-200' : 'bg-slate-50 border-slate-100/50'}`}>
              <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Sign Off</p>
              <p className={`text-[9px] font-bold ${remainingDays !== null && remainingDays <= 20 ? 'text-red-600' : 'text-slate-700'}`}>{signOff}</p>
            </div>
          </div>
        )}

        {remainingDays !== null && (
          <div className="mb-4 flex items-center justify-between px-1">
             <span className={`text-[9px] font-black uppercase tracking-widest ${statusText}`}>
                {remainingDays <= 0 ? "EXPIRED" : `${remainingDays} DAYS LEFT`}
             </span>
             {remainingDays <= 50 && <div className={`w-2 h-2 rounded-full ${bgPulse || (remainingDays <= 20 ? 'bg-red-500' : 'bg-orange-400')}`}></div>}
          </div>
        )}

        <div className="mt-auto bg-slate-900 rounded-xl p-3 flex justify-between items-center shadow-lg">
           <div className="flex flex-col"><span className="text-[7px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">PMS Key</span><span className="text-[10px] font-mono font-bold text-blue-300">{isPassVisible ? password : '••••••••'}</span></div>
           <button onClick={() => togglePassword(id, roleKey)} className="text-slate-500 hover:text-white transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
        </div>
      </div>
    );
  };

  const getWatchlist = () => {
    const watchlist: any[] = [];
    crew.forEach(c => {
      const ship = ships.find(s => s.id === c.shipId);
      const roles = [
        { title: 'Captain', name: c.captainName, email: c.captainEmail, signOn: c.captainSignOn, signOff: c.captainSignOff, pass: c.captainPassword, roleKey: 'captain', original: c },
        { title: 'Chief Officer', name: c.coName, email: c.coEmail, signOn: c.coSignOn, signOff: c.coSignOff, pass: c.coPassword, roleKey: 'co', original: c },
        { title: 'Chief Engineer', name: c.ceName, email: c.ceEmail, signOn: c.ceSignOn, signOff: c.ceSignOff, pass: c.cePassword, roleKey: 'ce', original: c }
      ];

      roles.forEach(r => {
        const days = calculateRemainingDays(r.signOff);
        if (days !== null && days <= 50) {
          watchlist.push({ ...r, id: c.id, shipName: ship?.name });
        }
      });
    });
    return watchlist.sort((a, b) => {
      const daysA = calculateRemainingDays(a.signOff) || 999;
      const daysB = calculateRemainingDays(b.signOff) || 999;
      return daysA - daysB;
    });
  };

  const ShipCrewGroup = ({ shipType }: { shipType: ShipType }) => {
    const typeCrew = crew.filter(c => {
      const ship = ships.find(s => s.id === c.shipId);
      return ship?.type === shipType;
    });

    if (typeCrew.length === 0) return null;

    return (
      <section className="mb-20">
         <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-10 flex items-center gap-4 px-2">{shipType} Group <div className="flex-grow h-px bg-slate-100"></div></h3>
         <div className="space-y-16">
           {typeCrew.map(c => {
             const ship = ships.find(s => s.id === c.shipId);
             const pic = officeStaff.find(o => o.id === c.picId);
             const ts = officeStaff.find(o => o.id === c.tsId);
             return (
               <div key={c.id}>
                 <div className="flex justify-between items-center mb-6 px-4">
                   <div className="flex items-center gap-4"><img src={ship?.image} className="w-12 h-12 rounded-xl object-cover shadow-sm" /><h4 className="text-xl font-black text-slate-800">{ship?.name}</h4></div>
                   <div className="flex gap-2">
                     <button onClick={() => onEditCrew(c)} className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-blue-500 transition-all"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                     <button onClick={() => onDeleteCrew(c.id)} className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                   </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    <PersonnelTile title="Captain" id={c.id} roleKey="captain" name={c.captainName} email={c.captainEmail} password={c.captainPassword} signOn={c.captainSignOn} signOff={c.captainSignOff} />
                    <PersonnelTile title="Chief Officer" id={c.id} roleKey="co" name={c.coName} email={c.coEmail} password={c.coPassword} signOn={c.coSignOn} signOff={c.coSignOff} />
                    <PersonnelTile title="Chief Engineer" id={c.id} roleKey="ce" name={c.ceName} email={c.ceEmail} password={c.cePassword} signOn={c.ceSignOn} signOff={c.ceSignOff} />
                    <PersonnelTile title={pic?.role || "Support PIC"} id={c.id} roleKey="pic" name={pic?.name} email={pic?.email} password={pic?.password} theme="office" />
                    <PersonnelTile title={ts?.role || "Superintendent"} id={c.id} roleKey="ts" name={ts?.name} email={ts?.email} password={ts?.password} theme="office" />
                 </div>
               </div>
             );
           })}
         </div>
      </section>
    );
  };

  const sortedOfficeStaff = [...officeStaff].sort((a, b) => {
    const priorityA = ROLE_PRIORITY[a.role as string] || 99;
    const priorityB = ROLE_PRIORITY[b.role as string] || 99;
    if (priorityA !== priorityB) return priorityA - priorityB;
    return a.name.localeCompare(b.name);
  });

  const watchlistData = getWatchlist();

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-700 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
        <div>
           <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Personnel</h2>
           <p className="text-slate-500 mt-2 font-medium">Hierarchy Control & Mandatory Watchlist Management.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-8 mb-12 border-b border-slate-100 pb-4">
         <button onClick={() => setActiveTab('fleet')} className={`text-xs font-black uppercase tracking-widest pb-2 transition-all border-b-4 flex items-center gap-2 ${activeTab === 'fleet' ? 'text-blue-500 border-blue-500' : 'text-slate-400 border-transparent'}`}>
           Full Fleet Entry
         </button>
         <button onClick={() => setActiveTab('office')} className={`text-xs font-black uppercase tracking-widest pb-2 transition-all border-b-4 flex items-center gap-2 ${activeTab === 'office' ? 'text-indigo-500 border-indigo-500' : 'text-slate-400 border-transparent'}`}>
           Office Staff Pool
         </button>
         <button onClick={() => setActiveTab('watchlist')} className={`text-xs font-black uppercase tracking-widest pb-2 transition-all border-b-4 flex items-center gap-2 ${activeTab === 'watchlist' ? 'text-red-500 border-red-500' : 'text-slate-400 border-transparent'}`}>
           Contract Watchlist
           {watchlistData.length > 0 && (
             <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">{watchlistData.length}</span>
           )}
         </button>
      </div>

      {activeTab === 'fleet' && (
        <>
          <div className="flex justify-end mb-8">
            <button onClick={onAddCrew} className="px-6 py-4 bg-blue-500 text-white rounded-[1.2rem] shadow-xl shadow-blue-100 hover:bg-blue-600 transition-all text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Assign Vessel Crew
            </button>
          </div>
          <ShipCrewGroup shipType="Moving Vessel" />
          <ShipCrewGroup shipType="Tugboat" />
        </>
      )}

      {activeTab === 'office' && (
        <>
          <div className="flex justify-end mb-8">
             <button onClick={onAddOffice} className="px-6 py-4 bg-indigo-500 text-white rounded-[1.2rem] shadow-xl shadow-indigo-100 hover:bg-indigo-600 transition-all text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
               Register Office Staff
             </button>
          </div>
          <section className="mb-20">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-10 flex items-center gap-4 px-2">Executive & Administrative Pool <div className="flex-grow h-px bg-slate-100"></div></h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sortedOfficeStaff.map(o => (
                <div key={o.id} className="relative group">
                    <PersonnelTile title={o.role} id={o.id} roleKey="staff" name={o.name} email={o.email} password={o.password} theme="office" />
                    <div className="absolute top-4 right-14 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => onEditOffice(o)} className="p-1.5 bg-white shadow-md rounded-lg text-slate-400 hover:text-blue-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={() => onDeleteOffice(o.id)} className="p-1.5 bg-white shadow-md rounded-lg text-slate-400 hover:text-red-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                </div>
              ))}
              {officeStaff.length === 0 && <div className="col-span-full py-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs border-2 border-dashed border-slate-100 rounded-[2rem]">No Office Staff Registered Yet</div>}
            </div>
          </section>
        </>
      )}

      {activeTab === 'watchlist' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           {watchlistData.map((w, idx) => (
             <div key={`${w.id}-${w.roleKey}-${idx}`} className="relative group">
                <PersonnelTile 
                  title={w.title} 
                  id={w.id} 
                  roleKey={w.roleKey} 
                  name={w.name} 
                  email={w.email} 
                  password={w.pass} 
                  signOn={w.signOn} 
                  signOff={w.signOff} 
                  shipName={w.shipName} 
                />
                <div className="absolute top-4 right-14 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => onEditCrew(w.original)} className="p-1.5 bg-white shadow-md rounded-lg text-slate-400 hover:text-blue-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                </div>
             </div>
           ))}
           {watchlistData.length === 0 && <div className="col-span-full py-20 text-center text-emerald-500 font-black uppercase tracking-widest text-xs bg-emerald-50/50 border-2 border-dashed border-emerald-200 rounded-[3rem]">All Personnel Contracts are Stable (Above 50 Days)</div>}
        </div>
      )}
    </div>
  );
};

export default CrewManagement;
