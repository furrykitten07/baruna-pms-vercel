
import React, { useState, useEffect } from 'react';
import { MonitoringLog, RequestOrder, TaskStatus } from '../types';
import { dbOps } from '../db';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  colorClass: string;
  icon: React.ReactNode;
}

const NumberInput: React.FC<NumberInputProps> = ({ label, value, onChange, colorClass, icon }) => (
  <div className="flex flex-col flex-1 min-w-0">
    <div className="flex items-center gap-2 mb-2 px-1">
      <div className={`p-1 rounded-lg bg-white shadow-sm ${colorClass}`}>
        {icon}
      </div>
      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{label}</p>
    </div>
    <div className="flex items-center bg-white border border-slate-100 rounded-2xl p-1 shadow-sm focus-within:ring-4 focus-within:ring-blue-50 focus-within:border-blue-200 transition-all">
      <button 
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-8 h-8 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M20 12H4" /></svg>
      </button>
      <input 
        type="number" 
        min="0" 
        value={value} 
        onChange={e => onChange(parseInt(e.target.value) || 0)}
        className={`flex-1 bg-transparent border-none text-center text-xl font-black outline-none w-full min-w-[60px] ${colorClass}`}
      />
      <button 
        type="button"
        onClick={() => onChange(value + 1)}
        className="w-8 h-8 flex items-center justify-center bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-50 hover:text-blue-500 transition-all active:scale-90"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M12 4v16m8-8H4" /></svg>
      </button>
    </div>
  </div>
);

interface MonitoringFormProps {
  shipId: string;
  onSubmit: (log: MonitoringLog) => void;
  initialData?: MonitoringLog;
}

const MonitoringForm: React.FC<MonitoringFormProps> = ({ shipId, onSubmit, initialData }) => {
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<MonitoringLog, 'id'>>({
    shipId,
    date: new Date().toISOString().split('T')[0],
    preventiveOnGoing: 0,
    preventiveDone: 0,
    correctiveOnGoing: 0,
    correctiveDone: 0,
    requestOrders: []
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        shipId: initialData.shipId,
        date: initialData.date,
        preventiveOnGoing: initialData.preventiveOnGoing,
        preventiveDone: initialData.preventiveDone,
        correctiveOnGoing: initialData.correctiveOnGoing,
        correctiveDone: initialData.correctiveDone,
        requestOrders: [...initialData.requestOrders]
      });
    }
  }, [initialData, shipId]);

  const addOrderField = () => {
    const newOrder: RequestOrder = {
      id: `ro-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderNumber: `RO/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`,
      status: TaskStatus.ON_GOING,
      orderDate: new Date().toISOString().split('T')[0],
      maintenanceDate: '',
      categoryId: ''
    };
    setFormData({ ...formData, requestOrders: [...formData.requestOrders, newOrder] });
  };

  const removeOrderField = (id: string) => {
    setFormData({ ...formData, requestOrders: formData.requestOrders.filter(o => o.id !== id) });
  };

  const updateOrderField = (id: string, updates: Partial<RequestOrder>) => {
    setFormData({
      ...formData,
      requestOrders: formData.requestOrders.map(o => o.id === id ? { ...o, ...updates } : o)
    });
  };

  const handleFileUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert("Hanya file PDF yang diperbolehkan.");
      return;
    }

    setIsUploading(id);
    try {
      const publicUrl = await dbOps.uploadFile(file);
      if (publicUrl) {
        updateOrderField(id, { 
          pdfData: publicUrl, 
          pdfName: file.name
        });
      }
    } catch (err) {
      alert("Gagal mengunggah file.");
    } finally {
      setIsUploading(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) {
      alert("Harap tunggu proses upload selesai...");
      return;
    }
    const finalLog: MonitoringLog = {
      ...formData,
      id: initialData?.id || `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
    };
    onSubmit(finalLog);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-full">
      {/* Header View */}
      <div className="p-6 bg-blue-600 rounded-[2rem] shadow-lg shadow-blue-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-white font-black uppercase tracking-widest text-sm">Monitoring Date</h4>
          <p className="text-blue-100 text-[10px] font-bold">Select the period for this record</p>
        </div>
        <input
          type="date"
          required
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          className="px-6 py-3 bg-white/20 backdrop-blur-md border border-white/20 rounded-xl text-white font-black outline-none focus:bg-white focus:text-blue-600 transition-all text-sm"
        />
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2.5rem] space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white shadow-md shadow-blue-50">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Preventive Jobs</span>
          </div>
          <div className="flex gap-4">
            <NumberInput label="Ongoing" value={formData.preventiveOnGoing} onChange={v => setFormData({...formData, preventiveOnGoing: v})} colorClass="text-blue-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <NumberInput label="Done" value={formData.preventiveDone} onChange={v => setFormData({...formData, preventiveDone: v})} colorClass="text-green-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>} />
          </div>
        </div>

        <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2.5rem] space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-md shadow-orange-50">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
             </div>
             <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Corrective Jobs</span>
          </div>
          <div className="flex gap-4">
            <NumberInput label="Ongoing" value={formData.correctiveOnGoing} onChange={v => setFormData({...formData, correctiveOnGoing: v})} colorClass="text-orange-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            <NumberInput label="Done" value={formData.correctiveDone} onChange={v => setFormData({...formData, correctiveDone: v})} colorClass="text-emerald-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>} />
          </div>
        </div>
      </div>

      {/* Request Order List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
           <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Document Lifecycle (RO)</h5>
           <button type="button" onClick={addOrderField} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
             + Add New RO
           </button>
        </div>

        <div className="space-y-4">
          {formData.requestOrders.map((order, idx) => (
            <div key={order.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] hover:shadow-xl hover:border-blue-100 transition-all animate-in slide-in-from-bottom-2">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* ID & Number */}
                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center font-black text-xs">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">RO ID</p>
                    <input 
                      type="text" value={order.orderNumber} 
                      onChange={e => updateOrderField(order.id, { orderNumber: e.target.value })}
                      className="w-full text-sm font-black text-slate-800 outline-none border-none focus:text-blue-600"
                    />
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Issue Date</label>
                    <input 
                      type="date" required value={order.orderDate} 
                      onChange={e => updateOrderField(order.id, { orderDate: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-600 outline-none focus:bg-white focus:border-blue-200 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Maint. Target</label>
                    <input 
                      type="date" required value={order.maintenanceDate} 
                      onChange={e => updateOrderField(order.id, { maintenanceDate: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-blue-600 outline-none focus:bg-white focus:border-blue-200 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Current Status</label>
                    <select 
                      value={order.status} 
                      onChange={e => updateOrderField(order.id, { status: e.target.value as TaskStatus })}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 outline-none cursor-pointer focus:bg-white focus:border-blue-200"
                    >
                      <option value={TaskStatus.ON_GOING}>On Going</option>
                      <option value={TaskStatus.DONE}>Done</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Attachment</label>
                    <label className={`w-full px-4 py-2 flex items-center justify-between border rounded-lg cursor-pointer transition-all ${isUploading === order.id ? 'bg-blue-50 border-blue-400' : 'bg-slate-50 border-slate-100 hover:bg-white'}`}>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest truncate max-w-[80px]">
                        {isUploading === order.id ? "Uploading..." : (order.pdfName || "Upload PDF")}
                      </span>
                      <svg xmlns="http://www.w3.org/2000/svg" className={`h-3.5 w-3.5 ${order.pdfData ? 'text-blue-500' : 'text-slate-300'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                      <input type="file" accept="application/pdf" className="hidden" disabled={!!isUploading} onChange={(e) => handleFileUpload(order.id, e)} />
                    </label>
                  </div>
                </div>

                {/* Delete Button */}
                <button 
                  type="button" onClick={() => removeOrderField(order.id)}
                  className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-90 flex-shrink-0 self-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </button>
              </div>
            </div>
          ))}
          {formData.requestOrders.length === 0 && (
            <div className="py-12 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-slate-300">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
               <span className="text-[10px] font-black uppercase tracking-widest">No request orders linked to this log</span>
            </div>
          )}
        </div>
      </div>

      <button 
        type="submit" 
        className="w-full py-5 bg-blue-600 text-white font-black rounded-[1.5rem] shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all uppercase tracking-widest text-xs"
      >
        Commit Monitoring Record
      </button>
    </form>
  );
};

export default MonitoringForm;
