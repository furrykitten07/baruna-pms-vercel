
import { createClient } from '@supabase/supabase-js';
import { Ship, MonitoringLog, ShipCrew, OfficePersonnel } from './types';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

const localStore = {
  save: (key: string, data: any) => {
    try {
      localStorage.setItem(`pms_${key}`, JSON.stringify(data));
    } catch (e) {
      console.warn(`LocalStorage penuh untuk ${key}.`);
    }
  },
  get: (key: string) => {
    const data = localStorage.getItem(`pms_${key}`);
    return data ? JSON.parse(data) : null;
  }
};

export const dbOps = {
  async resetDatabase(): Promise<void> {
    localStorage.clear();
    if (!supabase) return;
    try {
      await Promise.all([
        supabase.from('logs').delete().neq('id', '0'),
        supabase.from('crew').delete().neq('id', '0'),
        supabase.from('office_personnel').delete().neq('id', '0'),
        supabase.from('ships').delete().neq('id', '0')
      ]);
    } catch (e) { console.error("Reset Error:", e); }
  },

  async uploadFile(file: File, folder: 'ships' | 'docs' = 'docs'): Promise<string | null> {
    if (!supabase) return null;
    const BUCKET_NAME = 'pms-documents';
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    try {
      const { error } = await supabase.storage.from(BUCKET_NAME).upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
      return publicUrl;
    } catch (error) {
      console.error("Upload Error:", error);
      return null;
    }
  },

  async getAllShips(): Promise<Ship[]> {
    try {
      if (supabase) {
        const { data, error } = await supabase.from('ships').select('*').order('name');
        if (error) throw error;
        if (data && data.length > 0) {
          localStore.save('ships', data);
          return data;
        }
      }
    } catch (e) { console.error("Fetch ships error:", e); }
    return localStore.get('ships') || [];
  },

  async upsertShip(ship: Ship): Promise<void> {
    if (!supabase) return;
    const payload = {
      id: ship.id,
      name: ship.name,
      type: ship.type,
      image: ship.image,
      categories: ship.categories || []
    };
    const { error } = await supabase.from('ships').upsert(payload);
    if (error) throw error;
  },

  async getAllLogs(): Promise<MonitoringLog[]> {
    try {
      if (supabase) {
        const { data, error } = await supabase.from('logs').select('*').order('date', { ascending: false });
        if (error) throw error;
        if (data) {
          const formatted: MonitoringLog[] = data.map(l => ({
            id: l.id,
            shipId: l.ship_id,
            date: l.date,
            preventiveOnGoing: l.preventive_on_going || 0,
            preventiveDone: l.preventive_done || 0,
            correctiveOnGoing: l.corrective_on_going || 0,
            correctiveDone: l.corrective_done || 0,
            requestOrders: l.request_orders || []
          }));
          localStore.save('logs', formatted);
          return formatted;
        }
      }
    } catch (e) { console.error("Fetch logs error:", e); }
    return localStore.get('logs') || [];
  },

  async upsertLog(log: MonitoringLog): Promise<void> {
    if (!supabase) return;
    const payload = {
      id: log.id,
      ship_id: log.shipId,
      date: log.date,
      preventive_on_going: log.preventiveOnGoing || 0,
      preventive_done: log.preventiveDone || 0,
      corrective_on_going: log.correctiveOnGoing || 0,
      corrective_done: log.correctiveDone || 0,
      request_orders: log.requestOrders || []
    };
    const { error } = await supabase.from('logs').upsert(payload);
    if (error) throw error;
  },

  async getAllCrew(): Promise<ShipCrew[]> {
    try {
      if (supabase) {
        const { data, error } = await supabase.from('crew').select('*');
        if (error) throw error;
        if (data) {
          const formatted: ShipCrew[] = data.map(d => ({
             id: d.id, shipId: d.ship_id,
             captainName: d.captain_name, captainEmail: d.captain_email, captainPassword: d.captain_password, captainSignOn: d.captain_on, captainSignOff: d.captain_off,
             coName: d.co_name, coEmail: d.co_email, coPassword: d.co_password, coSignOn: d.co_on, coSignOff: d.co_off,
             ceName: d.ce_name, ceEmail: d.ce_email, cePassword: d.ce_password, ceSignOn: d.ce_on, ceSignOff: d.ce_off,
             picId: d.pic_id,
             tsId: d.ts_id
          }));
          localStore.save('crew', formatted);
          return formatted;
        }
      }
    } catch (e) { console.error("Fetch crew error:", e); }
    return localStore.get('crew') || [];
  },

  async upsertCrew(crew: ShipCrew): Promise<void> {
    if (!supabase) return;
    const payload = {
      id: crew.id,
      ship_id: crew.shipId,
      captain_name: crew.captainName, captain_email: crew.captainEmail, captain_password: crew.captainPassword, captain_on: crew.captainSignOn, captain_off: crew.captainSignOff,
      co_name: crew.coName, co_email: crew.coEmail, co_password: crew.coPassword, co_on: crew.coSignOn, co_off: crew.coSignOff,
      ce_name: crew.ceName, ce_email: crew.ceEmail, ce_password: crew.cePassword, ce_on: crew.ceSignOn, ce_off: crew.ceSignOff,
      pic_id: crew.picId,
      ts_id: crew.tsId
    };
    const { error } = await supabase.from('crew').upsert(payload);
    if (error) throw error;
  },

  async getAllOfficeStaff(): Promise<OfficePersonnel[]> {
    try {
      if (supabase) {
        const { data, error } = await supabase.from('office_personnel').select('*');
        if (error) throw error;
        if (data) {
          localStore.save('office_staff', data);
          return data;
        }
      }
    } catch (e) { console.error("Fetch office staff error:", e); }
    return localStore.get('office_staff') || [];
  },

  async upsertOfficeStaff(staff: OfficePersonnel): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('office_personnel').upsert(staff);
    if (error) throw error;
  },

  async saveShips(ships: Ship[]) { for (const s of ships) await this.upsertShip(s); },
  async saveLogs(logs: MonitoringLog[]) { for (const l of logs) await this.upsertLog(l); }
};
