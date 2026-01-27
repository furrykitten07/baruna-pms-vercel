
import React, { useState, useEffect } from 'react';
import { Ship, ShipCrew, OfficePersonnel, OfficeRole } from '../types';

interface CrewFormProps {
  mode: 'vessel' | 'office';
  ships: Ship[];
  officeStaff: OfficePersonnel[];
  onSaveCrew: (crew: ShipCrew) => void;
  onSaveOffice: (office: OfficePersonnel) => void;
  initialCrew?: ShipCrew;
  initialOffice?: OfficePersonnel;
}

const OFFICE_ROLES: OfficeRole[] = [
  'Direktur Utama', 
  'Direktur Keuangan', 
  'Direktur Operasi', 
  'Direktur Perencanaan dan Niaga', 
  'Manager Pemeliharaan', 
  'Manager Logistik', 
  'Manager Sertifikasi dan K3', 
  'Manager RenDal', 
  'VP RenDalHar', 
  'Crewing', 
  'PIC', 
  'Superintendent'
];

const CrewForm: React.FC<CrewFormProps> = ({ 
  mode, ships, officeStaff, onSaveCrew, onSaveOffice, initialCrew, initialOffice 
}) => {
  // Office Form State
  const [officeData, setOfficeData] = useState<OfficePersonnel>({
    id: `off-${Date.now()}`,
    name: '',
    email: '',
    password: '',
    role: 'PIC',
    createdAt: new Date().toISOString()
  });

  // Vessel Crew Form State
  const [vesselData, setVesselData] = useState<ShipCrew>({
    id: `crew-${Date.now()}`,
    shipId: ships[0]?.id || '',
    captainName: '', captainEmail: '', captainPassword: '', captainSignOn: '', captainSignOff: '',
    coName: '', coEmail: '', coPassword: '', coSignOn: '', coSignOff: '',
    ceName: '', ceEmail: '', cePassword: '', ceSignOn: '', ceSignOff: '',
    picId: '',
    tsId: ''
  });

  useEffect(() => {
    if (mode === 'office' && initialOffice) setOfficeData(initialOffice);
    if (mode === 'vessel' && initialCrew) setVesselData(initialCrew);
  }, [mode, initialOffice, initialCrew]);

  const handleOfficeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveOffice(officeData);
  };

  const handleVesselSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCrew(vesselData);
  };

  if (mode === 'office') {
    return (
      <form onSubmit={handleOfficeSubmit} className="space-y-8">
        <div className="p-8 bg-indigo-50/20 border border-indigo-50 rounded-[3rem] space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Assigned Role *</label>
              <select 
                value={officeData.role} 
                onChange={e => setOfficeData({...officeData, role: e.target.value as OfficeRole})}
                className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-100 font-bold appearance-none cursor-pointer"
              >
                <option value="" disabled>Select Role</option>
                {OFFICE_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">Full Name</label>
              <input type="text" required value={officeData.name} onChange={e => setOfficeData({...officeData, name: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 font-bold" placeholder="e.g. John Doe" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">Official Email</label>
                <input type="email" required value={officeData.email} onChange={e => setOfficeData({...officeData, email: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 font-bold" placeholder="name@company.com" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">PMS Access Key</label>
                <input type="text" required value={officeData.password} onChange={e => setOfficeData({...officeData, password: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 font-mono font-bold" placeholder="Enter Password" />
              </div>
            </div>
          </div>
        </div>
        <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 active:scale-95 transition-all">Commit Office Staff</button>
      </form>
    );
  }

  // STRICT FILTERS: Only roles of 'PIC' and 'Superintendent' are allowed for their respective slots
  const picOptions = officeStaff.filter(o => o.role === 'PIC');
  const tsOptions = officeStaff.filter(o => o.role === 'Superintendent');

  return (
    <form onSubmit={handleVesselSubmit} className="space-y-12 pb-10">
      <div className="space-y-6">
        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Target Vessel Selection</label>
        <select value={vesselData.shipId} onChange={e => setVesselData({...vesselData, shipId: e.target.value})} className="w-full px-8 py-6 bg-white border-2 border-slate-100 rounded-[2.5rem] font-black text-xl text-slate-800 outline-none focus:border-blue-500 shadow-xl shadow-slate-50 cursor-pointer">
          {ships.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {/* Vessel Roles */}
        <div className="space-y-8">
           <div className="flex items-center gap-4"><h5 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Crew Personnel Info</h5><div className="flex-grow h-px bg-blue-50"></div></div>
           {[
             {title: 'Captain', prefix: 'captain'},
             {title: 'Chief Officer', prefix: 'co'},
             {title: 'Chief Engineer', prefix: 'ce'}
           ].map(role => (
             <div key={role.prefix} className="p-8 bg-blue-50/30 border border-blue-50 rounded-[3rem] space-y-6">
                <div className="flex justify-between items-center px-2">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{role.title}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Full Identity Name</label>
                    <input type="text" placeholder="Full Name" value={(vesselData as any)[`${role.prefix}Name`]} onChange={e => setVesselData({...vesselData, [`${role.prefix}Name`]: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Vessel Email</label>
                    <input type="email" placeholder="Email" value={(vesselData as any)[`${role.prefix}Email`]} onChange={e => setVesselData({...vesselData, [`${role.prefix}Email`]: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Access Password</label>
                    <input type="text" placeholder="Password" value={(vesselData as any)[`${role.prefix}Password`]} onChange={e => setVesselData({...vesselData, [`${role.prefix}Password`]: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-mono font-bold outline-none focus:ring-4 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Contract: SIGN ON</label>
                    <input type="date" value={(vesselData as any)[`${role.prefix}SignOn`]} onChange={e => setVesselData({...vesselData, [`${role.prefix}SignOn`]: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-100 text-blue-600" />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-red-400 uppercase tracking-widest mb-1.5 ml-1">Contract: SIGN OFF</label>
                    <input type="date" value={(vesselData as any)[`${role.prefix}SignOff`]} onChange={e => setVesselData({...vesselData, [`${role.prefix}SignOff`]: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-red-100 text-red-500" />
                  </div>
                </div>
             </div>
           ))}
        </div>

        {/* Office Assignment */}
        <div className="space-y-8">
           <div className="flex items-center gap-4"><h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em]">Support Assignment (Strict Selection)</h5><div className="flex-grow h-px bg-indigo-50"></div></div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-indigo-50/30 border border-indigo-50 rounded-[2.5rem] space-y-4">
                 <label className="block text-[11px] font-black text-indigo-400 uppercase tracking-widest ml-1">Select PIC Only</label>
                 <select value={vesselData.picId} onChange={e => setVesselData({...vesselData, picId: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-indigo-100 cursor-pointer">
                    <option value="">- Assign Registered PIC -</option>
                    {picOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                 </select>
              </div>
              <div className="p-8 bg-emerald-50/30 border border-emerald-50 rounded-[2.5rem] space-y-4">
                 <label className="block text-[11px] font-black text-emerald-400 uppercase tracking-widest ml-1">Select Superintendent Only</label>
                 <select value={vesselData.tsId} onChange={e => setVesselData({...vesselData, tsId: e.target.value})} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-emerald-100 cursor-pointer">
                    <option value="">- Assign Registered TS -</option>
                    {tsOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                 </select>
              </div>
           </div>
        </div>
      </div>
      <button type="submit" className="w-full py-6 bg-blue-600 text-white font-black rounded-[2rem] shadow-2xl shadow-blue-100 uppercase tracking-widest text-xs active:scale-95 transition-all">Finalize Vessel Crew Assignment</button>
    </form>
  );
};

export default CrewForm;
