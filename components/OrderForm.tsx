
import React, { useState, useEffect } from 'react';
import { RequestOrder, TaskStatus } from '../types';

interface OrderFormProps {
  categoryId: string;
  onSubmit: (order: any) => void;
  initialData?: RequestOrder;
}

const OrderForm: React.FC<OrderFormProps> = ({ categoryId, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    orderNumber: `RO-${new Date().getFullYear()}-${Math.floor(Math.random() * 999).toString().padStart(3, '0')}`,
    status: TaskStatus.ON_GOING,
    orderDate: new Date().toISOString().split('T')[0],
    maintenanceDate: '',
    categoryId: categoryId
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        orderNumber: initialData.orderNumber || '',
        status: initialData.status || TaskStatus.ON_GOING,
        orderDate: initialData.orderDate || '',
        maintenanceDate: initialData.maintenanceDate || '',
        categoryId: initialData.categoryId || categoryId
      });
    }
  }, [initialData, categoryId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (initialData) {
      onSubmit({ ...initialData, ...formData });
    } else {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Order Number</label>
          <input
            type="text"
            readOnly
            value={formData.orderNumber}
            className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 font-bold cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Order Date</label>
            <input
              type="date"
              required
              value={formData.orderDate}
              onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none text-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Maintenance Date</label>
            <input
              type="date"
              required
              value={formData.maintenanceDate}
              onChange={(e) => setFormData({ ...formData, maintenanceDate: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 font-semibold text-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Current Status</label>
          <div className="grid grid-cols-2 gap-3">
            {Object.values(TaskStatus).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFormData({ ...formData, status })}
                className={`px-4 py-3 rounded-2xl text-sm font-bold border transition-all ${
                  formData.status === status 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' 
                    : 'bg-white border-slate-100 text-slate-400'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button 
        type="submit"
        className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]"
      >
        {initialData ? 'Update Request Order' : 'Submit Request Order'}
      </button>
    </form>
  );
};

export default OrderForm;
