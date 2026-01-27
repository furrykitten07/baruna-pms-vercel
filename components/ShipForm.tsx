
import React, { useState, useRef, useEffect } from 'react';
import { Ship, ShipType } from '../types';
import { dbOps } from '../db';

interface ShipFormProps {
  onSubmit: (ship: Ship) => void;
  onCancel: () => void;
  initialData?: Ship;
}

const ShipForm: React.FC<ShipFormProps> = ({ onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    type: '' as ShipType | ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        image: initialData.image || '',
        type: initialData.type
      });
      setLocalPreview(initialData.image || null);
    }
  }, [initialData]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setLocalPreview(previewUrl);

      setIsUploading(true);
      setStatusMessage('Syncing photo...');
      try {
        const publicUrl = await dbOps.uploadFile(file, 'ships');
        if (publicUrl) {
          setFormData(prev => ({ ...prev, image: publicUrl }));
          setStatusMessage('Upload Ready');
        }
      } catch (err) {
        setStatusMessage('Cloud full or error.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.type) {
      alert("Please select Vessel Category first.");
      return;
    }
    
    onSubmit({
      id: initialData?.id || `ship-${Date.now()}`,
      name: formData.name,
      type: formData.type as ShipType,
      image: formData.image || localPreview || 'https://images.unsplash.com/photo-1544211157-194165979c09?auto=format&fit=crop&w=800&q=80',
      categories: initialData?.categories || []
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-8">
        {/* Category Selector - MANDATORY FIRST */}
        <div>
          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">Fleet Category *</label>
          <div className="grid grid-cols-2 gap-4">
            {(['Moving Vessel', 'Tugboat'] as ShipType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, type })}
                className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3 ${formData.type === type ? 'bg-blue-500 border-blue-500 text-white shadow-xl shadow-blue-100 scale-[1.02]' : 'bg-white border-slate-100 text-slate-400 hover:border-blue-200'}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${formData.type === type ? 'bg-white/20' : 'bg-slate-50'}`}>
                  {type === 'Moving Vessel' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                  )}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">{type}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Vessel Name *</label>
          <input
            type="text" required placeholder="e.g. Malahayati Baruna"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-8 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] outline-none focus:bg-white focus:ring-8 focus:ring-blue-50 transition-all font-black text-slate-800"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Vessel Photo (Optional)</label>
          <div 
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`w-full h-40 border-2 border-dashed rounded-[2.5rem] transition-all flex flex-col items-center justify-center p-4 group overflow-hidden relative shadow-inner ${isUploading ? 'bg-blue-50 border-blue-200 cursor-wait' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-blue-400 cursor-pointer'}`}
          >
            {localPreview ? (
              <>
                <img src={localPreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <p className="text-white text-[10px] font-black uppercase tracking-widest">Change Photo</p>
                </div>
                {isUploading && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-white text-slate-400 flex items-center justify-center mb-2 shadow-sm group-hover:text-blue-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002-2z" /></svg>
                </div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-blue-500">Pick Photo (Leave empty for default)</p>
              </>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" disabled={isUploading} onChange={handleFileChange} />
          </div>
          {statusMessage && <p className="text-[9px] font-bold text-center mt-2 text-blue-500 uppercase tracking-widest">{statusMessage}</p>}
        </div>
      </div>

      <div className="flex gap-4">
        <button type="button" onClick={onCancel} className="flex-1 py-5 bg-slate-50 text-slate-400 font-black rounded-2xl uppercase tracking-[0.2em] text-[10px]">Cancel</button>
        <button type="submit" disabled={isUploading || !formData.name || !formData.type} className={`flex-[2] py-5 text-white font-black rounded-2xl shadow-xl transition-all active:scale-95 uppercase tracking-[0.2em] text-[10px] ${!formData.name || !formData.type ? 'bg-slate-200 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 shadow-blue-100'}`}>
          {initialData ? 'Update Record' : 'Register Vessel'}
        </button>
      </div>
    </form>
  );
};

export default ShipForm;
