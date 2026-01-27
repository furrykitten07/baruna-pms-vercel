
import { Ship, MonitoringLog, TaskStatus } from './types';

export const INITIAL_SHIPS: Ship[] = [
  {
    id: 'ship-1',
    name: 'Malahayati Baruna',
    // Added missing type property
    type: 'Moving Vessel',
    image: 'https://images.unsplash.com/photo-1544211157-194165979c09?auto=format&fit=crop&w=800&q=80',
    categories: [] // Categories no longer used in the main table
  },
  {
    id: 'ship-2',
    name: 'Kencana Baruna',
    // Added missing type property
    type: 'Moving Vessel',
    image: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=800&q=80',
    categories: []
  },
  {
    id: 'ship-3',
    name: 'Rasuna Baruna',
    // Added missing type property
    type: 'Tugboat',
    image: 'https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=800&q=80',
    categories: []
  },
  {
    id: 'ship-4',
    name: 'Intan Baruna',
    // Added missing type property
    type: 'Tugboat',
    image: 'https://images.unsplash.com/photo-1559139225-8216b8e8303e?auto=format&fit=crop&w=800&q=80',
    categories: []
  }
];

export const INITIAL_LOGS: MonitoringLog[] = [
  {
    id: 'log-1',
    shipId: 'ship-1',
    date: '2023-11-20',
    preventiveOnGoing: 2,
    preventiveDone: 5,
    correctiveOnGoing: 1,
    correctiveDone: 3,
    requestOrders: [
      { id: 'ro-1', orderNumber: 'RO/MH/23/001', status: TaskStatus.ON_GOING, orderDate: '2023-11-15', maintenanceDate: '2023-11-25' },
      { id: 'ro-2', orderNumber: 'RO/MH/23/002', status: TaskStatus.DONE, orderDate: '2023-11-10', maintenanceDate: '2023-11-12' }
    ]
  }
];
