
import React from 'react';
import { Ship, MonitoringLog, TaskStatus } from '../types';

interface ShipListProps {
  ships: Ship[];
  logs: MonitoringLog[];
  onSelectShip: (id: string) => void;
  onAddNewVessel: () => void;
  onEditShip: (ship: Ship) => void;
  onDeleteShip: (id: string) => void;
}

const ShipList: React.FC<ShipListProps> = ({ 
  ships, logs, onSelectShip, onAddNewVessel, onEditShip, onDeleteShip 
}) => {
  const getShipStats = (shipId: string) => {
    const shipLogs = logs
      .filter(l => l.shipId === shipId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestLog = shipLogs[0];
    const uniqueOrders = new Set<string>();
    shipLogs.forEach(log => log.requestOrders.forEach(order => uniqueOrders.add(order.orderNumber)));

    return {
      preventive: latestLog ? (latestLog.preventiveOnGoing + latestLog.preventiveDone) : 0,
      corrective: latestLog ? (latestLog.correctiveOnGoing + latestLog.correctiveDone) : 0,
      orders: uniqueOrders.size,
      lastMonitoring: latestLog ? latestLog.date : null
    };
  };

  const movingVessels = ships.filter(s => s.type === 'Moving Vessel');
  const tugboats = ships.filter(s => s.type === 'Tugboat');

  const ShipCard = ({ ship }: { ship: Ship }) => {
    const stats = getShipStats(ship.id);
    return (
      <div className="group relative bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 flex flex-col h-full">
        <div className="h-44 overflow-hidden relative cursor-pointer" onClick={() => onSelectShip(ship.id)}>
          <img src={ship.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={ship.name} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/10 to-transparent" />
          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
            <button onClick={(e) => { e.stopPropagation(); onEditShip(ship); }} className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center text-slate-600 hover:text-blue-500 transition-all shadow-lg active:scale-90"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
            <button onClick={(e) => { e.stopPropagation(); onDeleteShip(ship.id); }} className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-500 transition-all shadow-lg active:scale-90"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
          </div>
          <div className="absolute bottom-5 left-6 right-6">
            <h3 className="text-lg font-black text-white truncate drop-shadow-md leading-tight">{ship.name}</h3>
            <p className="text-[8px] font-black text-white/70 uppercase tracking-widest mt-1">Vessel Unit • {ship.type}</p>
          </div>
        </div>
        <div className="p-6 bg-white flex-grow cursor-pointer" onClick={() => onSelectShip(ship.id)}>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded-xl bg-blue-50/50">
              <p className="text-[7px] uppercase font-black text-blue-500 mb-0.5">Prev</p>
              <p className="text-sm font-black text-blue-700">{stats.preventive}</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-orange-50/50">
              <p className="text-[7px] uppercase font-black text-orange-500 mb-0.5">Corr</p>
              <p className="text-sm font-black text-orange-700">{stats.corrective}</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-indigo-50/50">
              <p className="text-[7px] uppercase font-black text-indigo-500 mb-0.5">RO</p>
              <p className="text-sm font-black text-indigo-700">{stats.orders}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Fleet Dashboard</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Monitoring active vessels categorized by fleet type.</p>
        </div>
        <button onClick={onAddNewVessel} className="px-8 py-5 bg-blue-500 text-white rounded-[1.5rem] shadow-2xl shadow-blue-100 hover:bg-blue-600 transition-all text-xs font-black uppercase tracking-widest flex items-center gap-3 active:scale-95">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
          Add New Vessel
        </button>
      </div>
      
      <div className="space-y-16">
        {/* Moving Vessels Section */}
        <section>
          <div className="flex items-center gap-4 mb-8 px-2">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Moving Vessels</h3>
            <div className="flex-grow h-px bg-slate-100"></div>
            <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-3 py-1 rounded-full">{movingVessels.length} UNITS</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {movingVessels.map(ship => <ShipCard key={ship.id} ship={ship} />)}
            {movingVessels.length === 0 && <div className="col-span-full py-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs border-2 border-dashed border-slate-100 rounded-[2rem]">No Moving Vessels Registered</div>}
          </div>
        </section>

        {/* Tugboats Section */}
        <section>
          <div className="flex items-center gap-4 mb-8 px-2">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Tugboats</h3>
            <div className="flex-grow h-px bg-slate-100"></div>
            <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-3 py-1 rounded-full">{tugboats.length} UNITS</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {tugboats.map(ship => <ShipCard key={ship.id} ship={ship} />)}
            {tugboats.length === 0 && <div className="col-span-full py-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs border-2 border-dashed border-slate-100 rounded-[2rem]">No Tugboats Registered</div>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ShipList;
