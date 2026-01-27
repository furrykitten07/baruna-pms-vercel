
import React, { useState, useMemo } from 'react';
import { Ship, MonitoringLog, TaskStatus, ShipType } from '../types';

interface FleetStatisticsProps {
  ships: Ship[];
  logs: MonitoringLog[];
}

const FleetStatistics: React.FC<FleetStatisticsProps> = ({ ships, logs }) => {
  const [typeFilter, setTypeFilter] = useState<'All' | ShipType>('All');
  const [highlightFilter, setHighlightFilter] = useState<'None' | 'Preventive' | 'Corrective' | 'RO'>('None');

  const getFullShipStats = (shipId: string) => {
    const shipLogs = (logs || []).filter(l => l && l.shipId === shipId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestLog = shipLogs[0];
    const allUniqueOrders = new Map<string, TaskStatus>();
    shipLogs.forEach(log => log.requestOrders.forEach(order => { if (order?.orderNumber) allUniqueOrders.set(order.orderNumber, order.status); }));

    let roOngoing = 0, roDone = 0;
    allUniqueOrders.forEach((status) => { if (status === TaskStatus.DONE) roDone++; else roOngoing++; });

    return {
      prevTotal: latestLog ? (latestLog.preventiveOnGoing + latestLog.preventiveDone) : 0,
      prevOngoing: latestLog ? (latestLog.preventiveOnGoing || 0) : 0,
      prevDone: latestLog ? (latestLog.preventiveDone || 0) : 0,
      corrTotal: latestLog ? (latestLog.correctiveOnGoing + latestLog.correctiveDone) : 0,
      corrOngoing: latestLog ? (latestLog.correctiveOnGoing || 0) : 0,
      corrDone: latestLog ? (latestLog.correctiveDone || 0) : 0,
      roTotal: allUniqueOrders.size,
      roOngoing, roDone, 
      lastMonitoring: latestLog ? new Date(latestLog.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : null
    };
  };

  const filteredShips = useMemo(() => {
    let result = [...ships];
    if (typeFilter !== 'All') result = result.filter(s => s.type === typeFilter);

    if (highlightFilter !== 'None') {
      result.sort((a, b) => {
        const statsA = getFullShipStats(a.id);
        const statsB = getFullShipStats(b.id);
        if (highlightFilter === 'Preventive') return statsB.prevTotal - statsA.prevTotal;
        if (highlightFilter === 'Corrective') return statsB.corrTotal - statsA.corrTotal;
        if (highlightFilter === 'RO') return statsB.roTotal - statsA.roTotal;
        return 0;
      });
    }
    return result;
  }, [ships, logs, typeFilter, highlightFilter]);

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-700 pb-20">
      <div className="mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Fleet Stats</h2>
          <p className="text-slate-500 mt-2 font-medium">Deep analysis of fleet health based on maintenance types.</p>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <div className="bg-white p-2 rounded-[1.5rem] border border-slate-100 flex gap-2 shadow-sm">
            {['All', 'Moving Vessel', 'Tugboat'].map(t => (
              <button key={t} onClick={() => setTypeFilter(t as any)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${typeFilter === t ? 'bg-blue-500 text-white shadow-lg shadow-blue-50' : 'text-slate-400 hover:text-blue-500'}`}>{t}</button>
            ))}
          </div>
          <div className="bg-white p-2 rounded-[1.5rem] border border-slate-100 flex gap-2 shadow-sm">
            <span className="px-3 py-2 text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center border-r border-slate-100">Sort By:</span>
            {['None', 'Preventive', 'Corrective', 'RO'].map(h => (
              <button key={h} onClick={() => setHighlightFilter(h as any)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${highlightFilter === h ? 'bg-orange-500 text-white shadow-lg shadow-orange-50' : 'text-slate-400 hover:text-orange-500'}`}>{h}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10">
        {filteredShips.map((ship) => {
          const stats = getFullShipStats(ship.id);
          return (
            <div key={ship.id} className="bg-white rounded-[3.5rem] border border-blue-50 shadow-sm overflow-hidden p-10 hover:shadow-2xl transition-all duration-500">
               <div className="flex flex-col lg:flex-row items-center justify-between gap-8 mb-10">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden shadow-lg border-2 border-slate-50">
                      <img src={ship.image} className="w-full h-full object-cover" alt={ship.name} />
                    </div>
                    <div>
                       <h4 className="text-2xl font-black text-slate-800 tracking-tight">{ship.name}</h4>
                       <div className="flex items-center gap-3 mt-1">
                        <span className="px-3 py-1 bg-slate-50 rounded-full text-[9px] font-black text-slate-400 uppercase tracking-widest">{ship.type}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest italic">Last Monitored: {stats.lastMonitoring || 'Never'}</span>
                       </div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center px-6 py-4 bg-blue-50 rounded-3xl border border-blue-100"><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Prev</p><p className="text-xl font-black text-blue-600">{stats.prevTotal}</p></div>
                    <div className="text-center px-6 py-4 bg-orange-50 rounded-3xl border border-orange-100"><p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Total Corr</p><p className="text-xl font-black text-orange-600">{stats.corrTotal}</p></div>
                    <div className="text-center px-6 py-4 bg-indigo-50 rounded-3xl border border-indigo-100"><p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Unique RO</p><p className="text-xl font-black text-indigo-600">{stats.roTotal}</p></div>
                  </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4 p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100">
                     <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Preventive Job Status</p>
                     <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-slate-100">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(stats.prevDone / (stats.prevTotal || 1)) * 100}%` }}></div>
                     </div>
                     <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest"><span>Done: {stats.prevDone}</span><span>On-Going: {stats.prevOngoing}</span></div>
                  </div>
                  <div className="space-y-4 p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100">
                     <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Corrective Job Status</p>
                     <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-slate-100">
                        <div className="h-full bg-orange-500 rounded-full" style={{ width: `${(stats.corrDone / (stats.corrTotal || 1)) * 100}%` }}></div>
                     </div>
                     <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest"><span>Done: {stats.corrDone}</span><span>On-Going: {stats.corrOngoing}</span></div>
                  </div>
                  <div className="space-y-4 p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100">
                     <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">RO Completion Analytics</p>
                     <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-slate-100">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(stats.roDone / (stats.roTotal || 1)) * 100}%` }}></div>
                     </div>
                     <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest"><span>Done: {stats.roDone}</span><span>On-Going: {stats.roOngoing}</span></div>
                  </div>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FleetStatistics;
