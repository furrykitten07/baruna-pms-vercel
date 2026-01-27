
export enum TaskStatus {
  ON_GOING = 'On Going',
  DONE = 'Done'
}

export enum TaskType {
  PREVENTIVE = 'Preventive',
  CORRECTIVE = 'Corrective'
}

export type ShipType = 'Moving Vessel' | 'Tugboat';

export type OfficeRole = 
  | 'Direktur Utama' 
  | 'Direktur Keuangan' 
  | 'Direktur Operasi' 
  | 'Direktur Perencanaan dan Niaga' 
  | 'Manager Pemeliharaan' 
  | 'Manager Logistik' 
  | 'Manager Sertifikasi dan K3' 
  | 'Manager RenDal' 
  | 'VP RenDalHar' 
  | 'Crewing' 
  | 'PIC' 
  | 'Superintendent';

export interface OfficePersonnel {
  id: string;
  name: string;
  email: string;
  password: string;
  role: OfficeRole;
  createdAt: string;
}

export interface RequestOrder {
  id: string;
  orderNumber: string;
  status: TaskStatus;
  orderDate: string; // YYYY-MM-DD
  maintenanceDate: string; // YYYY-MM-DD
  categoryId?: string;
  pdfData?: string; // Base64 encoded PDF data
  pdfName?: string;
}

export interface MaintenanceTask {
  id: string;
  type: TaskType;
  status: TaskStatus;
  description: string;
  categoryId: string;
  dateCreated: string;
}

export interface MonitoringLog {
  id: string;
  shipId: string;
  date: string;
  preventiveOnGoing: number;
  preventiveDone: number;
  correctiveOnGoing: number;
  correctiveDone: number;
  requestOrders: RequestOrder[];
}

export interface ShipCategory {
  id: string;
  name: string;
}

export interface Ship {
  id: string;
  name: string;
  type: ShipType;
  image?: string;
  categories: ShipCategory[];
}

export interface ShipCrew {
  id: string;
  shipId: string;
  // Captain
  captainName: string;
  captainEmail: string;
  captainPassword: string;
  captainSignOn: string;
  captainSignOff: string;
  // Chief Officer
  coName: string;
  coEmail: string;
  coPassword: string;
  coSignOn: string;
  coSignOff: string;
  // Chief Engineer
  ceName: string;
  ceEmail: string;
  cePassword: string;
  ceSignOn: string;
  ceSignOff: string;
  // Linked IDs to OfficePersonnel
  picId: string;
  tsId: string;
}
