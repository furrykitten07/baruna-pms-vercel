
import React from 'react';
import { Ship, MonitoringLog, TaskStatus } from '../types';

interface OrderTrackingProps {
  ships: Ship[];
  logs: MonitoringLog[];
}

interface TrackedOrder {
  orderNumber: string;
  ongoingDate: string;
  doneDate: string;
  daysDiff: number;
}

const OrderTracking: React.FC<OrderTrackingProps> = ({ ships, logs }) => {
  const getTrackedOrdersForShip = (shipId: string) => {
    const ordersMap = new Map<string, { ongoing: string[], done: string[] }>();
    const shipLogs = logs.filter(l => l.shipId === shipId);
    shipLogs.forEach(log => log.requestOrders.forEach(order => {
      if (!ordersMap.has(order.orderNumber)) ordersMap.set(order.orderNumber, { ongoing: [], done: [] });
      const entry = ordersMap.get(order.orderNumber)!;
      if (order.status === TaskStatus.ON_GOING) entry.ongoing.push(log.date);
      else if (order.status === TaskStatus.DONE) entry.done.push(log.date);
    }));

    const tracked: TrackedOrder[] = [];
    ordersMap.forEach((dates, orderNumber) => {
      if (dates.ongoing.length > 0 && dates.done.length > 0) {
        const earliestOngoing = dates.ongoing.sort()[0];
        const latestDone = dates.done.sort().reverse()[0];
        const d1 = new Date(earliestOngoing), d2 = new Date(latestDone);
        if (d2 >= d1) {
          const diffDays = Math.ceil(Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
          tracked.push({ orderNumber, ongoingDate: earliestOngoing, doneDate: latestDone, daysDiff: diffDays });
        }
      }
    });
    return tracked.sort((a, b) => new Date(b.doneDate).getTime() - new Date(a.doneDate).getTime());
  };

  const movingVessels = ships.filter(s => s.type === 'Moving Vessel');
  const tugboats = ships.filter(s => s.type === 'Tugboat');

  const ShipTable = ({ ship }: { ship: Ship }) => {
    const trackedOrders = getTrackedOrdersForShip(ship.id);
    return (
      <div className="bg-white rounded-[3rem] border border-blue-50 shadow-sm overflow-hidden mb-10">
        <div className="p-8 bg-slate-50/50 flex items-center justify-between border-b border-slate-100">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm"><img src={ship.image} className="w-full h-full object-cover" /></div>
              <div><h4 className="text-lg font-black text-slate-800 leading-tight">{ship.name}</h4><p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Active Tracking • {ship.type}</p></div>
           </div>
           <span className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">{trackedOrders.length} Completed Cycles</span>
        </div>
        <div className="p-8">
           {trackedOrders.length > 0 ? (
             <table className="w-full text-left">
               <thead><tr><th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">RO Number</th><th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Duration</th><th className="pb-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th></tr></thead>
               <tbody className="divide-y divide-slate-50">
                 {trackedOrders.map(o => (
                   <tr key={o.orderNumber} className="hover:bg-slate-50 transition-colors">
                     <td className="py-4 text-xs font-black text-slate-700">{o.orderNumber}</td>
                     <td className="py-4 text-center"><span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black">{o.daysDiff} DAYS</span></td>
                     <td className="py-4 text-right"><span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Lifecycle OK</span></td>
                   </tr>
                 ))}
               </tbody>
             </table>
           ) : (
             <p className="text-center py-6 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">No status changes detected</p>
           )}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-700 pb-20">
      <div className="mb-12">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Order Lifecycle</h2>
        <p className="text-slate-500 mt-2 font-medium">Tracking time gap between 'On-Going' and 'Done' status per RO.</p>
      </div>
      
      <div className="space-y-12">
        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-6 flex items-center gap-4 px-2">Moving Vessel Group <div className="flex-grow h-px bg-slate-100"></div></h3>
          {movingVessels.map(s => <ShipTable key={s.id} ship={s} />)}
        </section>
        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-6 flex items-center gap-4 px-2">Tugboat Group <div className="flex-grow h-px bg-slate-100"></div></h3>
          {tugboats.map(s => <ShipTable key={s.id} ship={s} />)}
        </section>
      </div>
    </div>
  );
};

export default OrderTracking;
