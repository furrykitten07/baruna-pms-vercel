
import React, { useState, useEffect } from 'react';
import { MaintenanceTask, TaskType, TaskStatus } from '../types';

interface TaskFormProps {
  categoryId: string;
  onSubmit: (task: any) => void;
  initialData?: MaintenanceTask;
}

const TaskForm: React.FC<TaskFormProps> = ({ categoryId, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    type: TaskType.PREVENTIVE,
    status: TaskStatus.ON_GOING,
    description: '',
    categoryId: categoryId
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        type: initialData.type || TaskType.PREVENTIVE,
        status: initialData.status || TaskStatus.ON_GOING,
        description: initialData.description || '',
        categoryId: initialData.categoryId || categoryId
      });
    }
  }, [initialData, categoryId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (initialData) {
      onSubmit({ ...initialData, ...formData });
    } else {
      onSubmit({ ...formData, dateCreated: new Date().toISOString().split('T')[0] });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Maintenance Type</label>
          <div className="grid grid-cols-2 gap-3">
            {(Object.values(TaskType) as TaskType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, type })}
                className={`px-4 py-3 rounded-2xl text-sm font-bold border transition-all ${
                  formData.type === type 
                    ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-blue-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Status</label>
          <div className="grid grid-cols-2 gap-3">
            {Object.values(TaskStatus).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFormData({ ...formData, status })}
                className={`px-4 py-3 rounded-2xl text-sm font-bold border transition-all ${
                  formData.status === status 
                    ? status === TaskStatus.DONE 
                      ? 'bg-green-50 border-green-200 text-green-600 shadow-sm'
                      : 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm'
                    : 'bg-white border-slate-100 text-slate-400 hover:border-blue-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Task Description</label>
          <textarea
            required
            placeholder="Describe the maintenance work..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all outline-none resize-none h-32 text-slate-700"
          />
        </div>
      </div>

      <button 
        type="submit"
        className="w-full py-4 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
      >
        {initialData ? 'Update Task' : 'Confirm & Create Task'}
      </button>
    </form>
  );
};

export default TaskForm;
