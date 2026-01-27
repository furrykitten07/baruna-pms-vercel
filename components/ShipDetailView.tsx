
import React, { useState } from 'react';
import { Ship, MonitoringLog, RequestOrder, TaskStatus } from '../types';

interface ShipDetailViewProps {
  ship: Ship;
  logs: MonitoringLog[];
  onBack: () => void;
  onAddLog: () => void;
  onEditLog: (log: MonitoringLog) => void;
  onDeleteLog: (id: string) => void;
}

const ShipDetailView: React.FC<ShipDetailViewProps> = ({
  ship,
  logs,
  onBack,
  onAddLog,
  onEditLog,
  onDeleteLog
}) => {
  const [selectedLogOrders, setSelectedLogOrders] = useState<{orders: RequestOrder[], date: string} | null>(null);
  const [previewPdf, setPreviewPdf] = useState<{data: string, name: string} | null>(null);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const downloadPdf = (pdfData: string, pdfName: string) => {
    const link = document.createElement('a');
    link.href = pdfData;
    link.download = pdfName || 'document.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center space-x-6">
          <button 
            onClick={onBack}
            className="group w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-2xl hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">{ship.name}</h2>
            <div className="flex items-center space-x-3 mt-3">
              <span className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full border border-blue-100 uppercase tracking-widest">
                PMS Tracking Active
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="text-sm font-medium text-slate-400">Total Monitoring: {logs.length} Records</span>
            </div>
          </div>
        </div>

        <button 
          onClick={onAddLog}
          className="px-6 py-4 bg-blue-500 text-white font-extrabold rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 flex items-center gap-3 transform active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Monitoring Record
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-blue-50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden mb-12">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-50/40">
                <th rowSpan={2} className="p-8 border-b border-blue-100 text-slate-500 font-bold text-[11px] uppercase tracking-[0.2em]">Monitoring Date</th>
                <th colSpan={2} className="p-4 border-b border-blue-100 text-center text-blue-500 font-bold text-[11px] uppercase tracking-[0.2em]">Preventive Task</th>
                <th colSpan={2} className="p-4 border-b border-blue-100 text-center text-orange-500 font-bold text-[11px] uppercase tracking-[0.2em]">Corrective Task</th>
                <th rowSpan={2} className="p-4 border-b border-blue-100 text-center text-slate-500 font-bold text-[11px] uppercase tracking-[0.2em]">Request Order</th>
                <th rowSpan={2} className="p-4 border-b border-blue-100 text-center text-slate-500 font-bold text-[11px] uppercase tracking-[0.2em]">Action</th>
              </tr>
              <tr className="bg-blue-50/20">
                <th className="p-3 border-b border-blue-100 text-center text-[9px] font-extrabold text-slate-400 uppercase tracking-widest border-r border-blue-50/30">On Going</th>
                <th className="p-3 border-b border-blue-100 text-center text-[9px] font-extrabold text-slate-400 uppercase tracking-widest border-r border-blue-50/50">Done</th>
                <th className="p-3 border-b border-blue-100 text-center text-[9px] font-extrabold text-slate-400 uppercase tracking-widest border-r border-blue-50/30">On Going</th>
                <th className="p-3 border-b border-blue-100 text-center text-[9px] font-extrabold text-slate-400 uppercase tracking-widest border-r border-blue-50/50">Done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedLogs.length > 0 ? sortedLogs.map((log) => (
                <tr key={log.id} className="group hover:bg-blue-50/10 transition-all duration-300">
                  <td className="p-8">
                    <div className="flex flex-col">
                      <span className="text-lg font-bold text-slate-800">{formatDate(log.date)}</span>
                      <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1">Logged Successfully</span>
                    </div>
                  </td>
                  
                  <td className="p-4 text-center border-r border-slate-50">
                    <div className={`inline-flex items-center justify-center min-w-[2.5rem] h-9 rounded-xl text-xs font-bold ${log.preventiveOnGoing > 0 ? 'bg-blue-100 text-blue-700' : 'bg-slate-50 text-slate-300'}`}>
                      {log.preventiveOnGoing}
                    </div>
                  </td>
                  <td className="p-4 text-center border-r border-blue-50/50">
                    <div className={`inline-flex items-center justify-center min-w-[2.5rem] h-9 rounded-xl text-xs font-bold ${log.preventiveDone > 0 ? 'bg-green-100 text-green-700' : 'bg-slate-50 text-slate-300'}`}>
                      {log.preventiveDone}
                    </div>
                  </td>

                  <td className="p-4 text-center border-r border-slate-50">
                    <div className={`inline-flex items-center justify-center min-w-[2.5rem] h-9 rounded-xl text-xs font-bold ${log.correctiveOnGoing > 0 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-300'}`}>
                      {log.correctiveOnGoing}
                    </div>
                  </td>
                  <td className="p-4 text-center border-r border-blue-50/50">
                    <div className={`inline-flex items-center justify-center min-w-[2.5rem] h-9 rounded-xl text-xs font-bold ${log.correctiveDone > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-50 text-slate-300'}`}>
                      {log.correctiveDone}
                    </div>
                  </td>

                  <td className="p-4 text-center">
                    <button 
                      onClick={() => setSelectedLogOrders({ orders: log.requestOrders, date: log.date })}
                      className={`px-5 py-2.5 rounded-2xl text-xs font-bold border transition-all ${log.requestOrders.length > 0 ? 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100 shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'}`}
                      disabled={log.requestOrders.length === 0}
                    >
                      {log.requestOrders.length} <span className="opacity-60 ml-1">Orders</span>
                    </button>
                  </td>

                  <td className="p-4 text-center">
                    <div className="flex justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onEditLog(log)}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50 transition-all active:scale-90"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button 
                        onClick={() => onDeleteLog(log.id)}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all active:scale-90"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <div className="flex flex-col items-center">
                       <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                       </div>
                       <h3 className="text-xl font-bold text-slate-400">No Monitoring Records Found</h3>
                       <p className="text-slate-400 text-sm mt-1">Start by adding a new monitoring session above.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLogOrders && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] w-full max-w-4xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Request Orders History</h3>
                  <p className="text-sm text-slate-400 font-medium mt-1">Record for: <span className="text-blue-500 font-bold">{formatDate(selectedLogOrders.date)}</span></p>
                </div>
                <button 
                  onClick={() => setSelectedLogOrders(null)}
                  className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-xl transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              
              <div className="flex-grow overflow-y-auto space-y-4 pr-4 custom-scrollbar">
                {selectedLogOrders.orders.map((order, idx) => (
                  <div key={order.id} className="p-6 border border-slate-100 rounded-[2rem] bg-slate-50/40 hover:bg-white hover:shadow-lg transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start space-x-5">
                        <div className="w-12 h-12 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-blue-500 shadow-sm font-black">
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="text-xl font-black text-slate-800 tracking-tight">{order.orderNumber}</h4>
                          <span className={`inline-block mt-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${order.status === TaskStatus.DONE ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-8 md:text-right">
                        <div>
                          <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Order Issued</p>
                          <p className="text-sm font-bold text-slate-700">{formatDate(order.orderDate)}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Maintenance</p>
                          <p className="text-sm font-bold text-blue-600">{formatDate(order.maintenanceDate)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 md:border-l border-slate-100 md:pl-6">
                        {order.pdfData ? (
                          <>
                            <button 
                              onClick={() => setPreviewPdf({ data: order.pdfData!, name: order.pdfName! })}
                              className="px-4 py-2.5 bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all flex items-center gap-2"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                              Preview
                            </button>
                            <button 
                              onClick={() => downloadPdf(order.pdfData!, order.pdfName!)}
                              className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-all"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest italic">No Document</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <button 
                  onClick={() => setSelectedLogOrders(null)}
                  className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all"
                >
                  CLOSE HISTORY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Preview Modal Overlay */}
      {previewPdf && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 leading-none">{previewPdf.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Document Preview</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => downloadPdf(previewPdf.data, previewPdf.name)}
                  className="px-4 py-2 bg-blue-500 text-white text-[10px] font-black uppercase rounded-lg hover:bg-blue-600"
                >
                  Download
                </button>
                <button 
                  onClick={() => setPreviewPdf(null)}
                  className="w-10 h-10 flex items-center justify-center bg-white border rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            <div className="flex-grow bg-slate-200">
              <iframe 
                src={previewPdf.data} 
                className="w-full h-full border-none"
                title="PDF Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipDetailView;
