
import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300 overflow-hidden">
      <div 
        className={`bg-white rounded-[2.5rem] w-full ${maxWidth} shadow-[0_32px_64px_-15px_rgba(0,0,0,0.2)] flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 border border-white relative`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 py-6 flex justify-between items-center border-b border-slate-50 flex-shrink-0">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h3>
            <div className="w-12 h-1 bg-blue-500 rounded-full mt-1"></div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 active:scale-90"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-8 overflow-y-auto overflow-x-hidden custom-scrollbar flex-grow">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
