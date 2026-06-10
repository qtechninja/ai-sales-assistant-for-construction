import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, XCircle, X, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(({ id, message, type }) => (
          <div
            key={id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium pointer-events-auto transition-all duration-200 ${
              type === 'success' ? 'bg-emerald-600 text-white' :
              type === 'error' ? 'bg-red-600 text-white' :
              'bg-amber-500 text-white'
            }`}
          >
            {type === 'success' && <CheckCircle className="w-4 h-4 flex-shrink-0" />}
            {type === 'error' && <XCircle className="w-4 h-4 flex-shrink-0" />}
            {type === 'warning' && <AlertTriangle className="w-4 h-4 flex-shrink-0" />}
            <span>{message}</span>
            <button onClick={() => remove(id)} className="ml-2 opacity-75 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
