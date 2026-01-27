
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Ship, MonitoringLog, ShipCrew, OfficePersonnel } from './types';
import { INITIAL_SHIPS, INITIAL_LOGS } from './constants';
import { dbOps, supabase } from './db';
import ShipList from './components/ShipList';
import ShipDetailView from './components/ShipDetailView';
import Navbar from './components/Navbar';
import Modal from './components/Modal';
import MonitoringForm from './components/MonitoringForm';
import ShipForm from './components/ShipForm';
import FleetStatistics from './components/FleetStatistics';
import OrderTracking from './components/OrderTracking';
import CrewManagement from './components/CrewManagement';
import CrewForm from './components/CrewForm';
import SettingsView from './components/SettingsView';

const App: React.FC = () => {
  const [ships, setShips] = useState<Ship[]>([]);
  const [logs, setLogs] = useState<MonitoringLog[]>([]);
  const [crew, setCrew] = useState<ShipCrew[]>([]);
  const [officeStaff, setOfficeStaff] = useState<OfficePersonnel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSupabaseMissing, setIsSupabaseMissing] = useState(false);
  
  const [currentView, setCurrentView] = useState<'dashboard' | 'stats' | 'tracking' | 'crew' | 'system'>('dashboard');
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const [isCrewModalOpen, setIsCrewModalOpen] = useState(false);
  const [crewModalMode, setCrewModalMode] = useState<'vessel' | 'office'>('vessel');
  const [editingLog, setEditingLog] = useState<MonitoringLog | null>(null);
  const [editingShip, setEditingShip] = useState<Ship | null>(null);
  const [editingCrew, setEditingCrew] = useState<ShipCrew | null>(null);
  const [editingOffice, setEditingOffice] = useState<OfficePersonnel | null>(null);

  const loadData = useCallback(async () => {
    if (!supabase) {
      setIsSupabaseMissing(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [dbShips, dbLogs, dbCrew, dbOffice] = await Promise.all([
        dbOps.getAllShips(),
        dbOps.getAllLogs(),
        dbOps.getAllCrew(),
        dbOps.getAllOfficeStaff()
      ]);

      if (dbShips.length === 0 && ships.length === 0) {
        setShips(INITIAL_SHIPS);
        setLogs(INITIAL_LOGS);
        await dbOps.saveShips(INITIAL_SHIPS);
        await dbOps.saveLogs(INITIAL_LOGS);
      } else {
        setShips(dbShips);
        setLogs(dbLogs);
        setCrew(dbCrew);
        setOfficeStaff(dbOffice);
      }
    } catch (error) {
      console.error("Gagal sinkronisasi data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [ships.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const watchlistCount = useMemo(() => {
    let count = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    crew.forEach(c => {
      [c.captainSignOff, c.coSignOff, c.ceSignOff].forEach(dateStr => {
        if (dateStr) {
          const end = new Date(dateStr);
          const days = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          if (days <= 50) count++;
        }
      });
    });
    return count;
  }, [crew]);

  const handleExportData = () => {
    const data = { ships, logs, crew, officeStaff, version: '1.3', exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pms_backup_v1.3_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = JSON.parse(e.target?.result as string);
        if (content.ships && content.logs) {
          if (window.confirm("Import akan menimpa data di Cloud. Lanjutkan?")) {
            setIsLoading(true);
            setShips(content.ships);
            setLogs(content.logs);
            setCrew(content.crew || []);
            setOfficeStaff(content.officeStaff || []);
            await dbOps.saveShips(content.ships);
            await dbOps.saveLogs(content.logs);
            if (content.crew) {
              for (const c of content.crew) await dbOps.upsertCrew(c);
            }
            if (content.officeStaff) {
              for (const o of content.officeStaff) await dbOps.upsertOfficeStaff(o);
            }
            setIsLoading(false);
            alert("Data berhasil diimpor!");
          }
        }
      } catch (err) { alert("Gagal membaca file backup."); setIsLoading(false); }
    };
    reader.readAsText(file);
  };

  const handleResetData = async () => {
    if (window.confirm("Hapus SEMUA data di Cloud? Tindakan ini tidak bisa dibatalkan.")) {
      setIsLoading(true);
      await dbOps.resetDatabase();
      window.location.reload();
    }
  };

  const handleSaveShip = async (shipData: Ship) => {
    try {
      await dbOps.upsertShip(shipData);
      setShips(prev => {
        const exists = prev.find(s => s.id === shipData.id);
        return exists ? prev.map(s => s.id === shipData.id ? shipData : s) : [shipData, ...prev];
      });
      setIsShipModalOpen(false);
    } catch (err: any) { alert(`Gagal simpan kapal: ${err.message}`); }
  };

  const handleDeleteShip = async (id: string) => {
    if (window.confirm("Hapus kapal? Data monitoring terkait juga akan hilang.")) {
      if (supabase) {
        const { error } = await supabase.from('ships').delete().eq('id', id);
        if (error) { alert("Gagal menghapus dari Cloud."); return; }
      }
      setShips(prev => prev.filter(s => s.id !== id));
      if (selectedShipId === id) setSelectedShipId(null);
    }
  };

  const handleSaveLog = async (log: MonitoringLog) => {
    if (!log.id) log.id = `log-${Date.now()}`;
    try {
      await dbOps.upsertLog(log);
      setLogs(prev => {
        const exists = prev.find(l => l.id === log.id);
        return exists ? prev.map(l => l.id === log.id ? log : l) : [log, ...prev];
      });
      setIsLogModalOpen(false);
    } catch (err: any) { alert(`Gagal simpan monitoring: ${err.message}`); }
  };

  const handleSaveCrew = async (crewData: ShipCrew) => {
    try {
      await dbOps.upsertCrew(crewData);
      setCrew(prev => {
        const exists = prev.find(c => c.id === crewData.id);
        return exists ? prev.map(c => c.id === crewData.id ? crewData : c) : [crewData, ...prev];
      });
      setIsCrewModalOpen(false);
    } catch (err: any) { alert(`Gagal simpan personel: ${err.message}`); }
  };

  const handleSaveOffice = async (officeData: OfficePersonnel) => {
    try {
      await dbOps.upsertOfficeStaff(officeData);
      setOfficeStaff(prev => {
        const exists = prev.find(o => o.id === officeData.id);
        return exists ? prev.map(o => o.id === officeData.id ? officeData : o) : [officeData, ...prev];
      });
      setIsCrewModalOpen(false);
    } catch (err: any) { alert(`Gagal simpan staf kantor: ${err.message}`); }
  };

  const handleDeleteOffice = async (id: string) => {
    if (window.confirm("Hapus staf kantor ini?")) {
      if (supabase) {
        const { error } = await supabase.from('office_personnel').delete().eq('id', id);
        if (error) { alert("Gagal menghapus."); return; }
      }
      setOfficeStaff(prev => prev.filter(o => o.id !== id));
    }
  };

  if (isSupabaseMissing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-10 text-center">
        <div className="w-24 h-24 bg-red-100 text-red-500 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-2xl">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Koneksi Supabase Hilang</h2>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-50 border-t-blue-500 rounded-full animate-spin mb-6"></div>
        <h2 className="text-xl font-black text-slate-800 tracking-tight italic">Sinkronisasi Fleet...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100">
      <Navbar 
        activeView={selectedShipId ? 'detail' : currentView}
        onHome={() => { setSelectedShipId(null); setCurrentView('dashboard'); }} 
        onStats={() => { setSelectedShipId(null); setCurrentView('stats'); }}
        onTracking={() => { setSelectedShipId(null); setCurrentView('tracking'); }}
        onCrew={() => { setSelectedShipId(null); setCurrentView('crew'); }}
        onSystem={() => { setSelectedShipId(null); setCurrentView('system'); }}
        watchlistCount={watchlistCount}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedShipId ? (
          <ShipDetailView ship={ships.find(s => s.id === selectedShipId)!} logs={logs.filter(l => l.shipId === selectedShipId)} onBack={() => setSelectedShipId(null)} onAddLog={() => {setEditingLog(null); setIsLogModalOpen(true);}} onEditLog={(l) => {setEditingLog(l); setIsLogModalOpen(true);}} onDeleteLog={(id) => setLogs(prev => prev.filter(l => l.id !== id))} />
        ) : currentView === 'stats' ? (
          <FleetStatistics ships={ships} logs={logs} />
        ) : currentView === 'tracking' ? (
          <OrderTracking ships={ships} logs={logs} />
        ) : currentView === 'crew' ? (
          <CrewManagement 
            ships={ships} 
            crew={crew} 
            officeStaff={officeStaff}
            onAddCrew={() => { setEditingCrew(null); setCrewModalMode('vessel'); setIsCrewModalOpen(true); }} 
            onAddOffice={() => { setEditingOffice(null); setCrewModalMode('office'); setIsCrewModalOpen(true); }}
            onEditCrew={(c) => { setEditingCrew(c); setCrewModalMode('vessel'); setIsCrewModalOpen(true); }} 
            onEditOffice={(o) => { setEditingOffice(o); setCrewModalMode('office'); setIsCrewModalOpen(true); }}
            onDeleteCrew={(id) => setCrew(prev => prev.filter(c => c.id !== id))} 
            onDeleteOffice={handleDeleteOffice}
          />
        ) : currentView === 'system' ? (
          <SettingsView onExport={handleExportData} onImport={handleImportData} onReset={handleResetData} shipsCount={ships.length} logsCount={logs.length} crewCount={crew.length} />
        ) : (
          <ShipList ships={ships} logs={logs} onSelectShip={setSelectedShipId} onAddNewVessel={() => { setEditingShip(null); setIsShipModalOpen(true); }} onEditShip={(s) => {setEditingShip(s); setIsShipModalOpen(true);}} onDeleteShip={handleDeleteShip} />
        )}
      </main>

      <Modal isOpen={isLogModalOpen} onClose={() => setIsLogModalOpen(false)} title={editingLog ? 'Update Monitoring' : 'New Monitoring Record'} maxWidth="max-w-4xl">
        <MonitoringForm shipId={selectedShipId || ''} onSubmit={handleSaveLog} initialData={editingLog || undefined} />
      </Modal>

      <Modal isOpen={isShipModalOpen} onClose={() => setIsShipModalOpen(false)} title={editingShip ? 'Update Vessel' : 'Register Vessel'}>
        <ShipForm onSubmit={handleSaveShip} onCancel={() => setIsShipModalOpen(false)} initialData={editingShip || undefined} />
      </Modal>

      <Modal isOpen={isCrewModalOpen} onClose={() => setIsCrewModalOpen(false)} title={crewModalMode === 'office' ? (editingOffice ? 'Update Office Staff' : 'Register Office Staff') : (editingCrew ? 'Update Vessel Crew' : 'Assign Vessel Crew')} maxWidth="max-w-4xl">
        <CrewForm 
          mode={crewModalMode}
          ships={ships} 
          officeStaff={officeStaff}
          onSaveCrew={handleSaveCrew}
          onSaveOffice={handleSaveOffice}
          initialCrew={editingCrew || undefined}
          initialOffice={editingOffice || undefined}
        />
      </Modal>
    </div>
  );
};

export default App;
