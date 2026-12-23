import { createContext, useCallback, useContext, useState } from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

const ToastContext = createContext(() => {});
const ICONS = { success: CheckCircle2, danger: XCircle, warning: AlertTriangle, info: Info };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t.slice(-3), { id, message, type }]);
  }, []);

  const remove = id => setToasts(t => t.filter(x => x.id !== id));

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <ToastContainer position="top-end" className="p-3 cy-toasts">
        {toasts.map(t => {
          const Icon = ICONS[t.type] || Info;
          return (
            <Toast key={t.id} onClose={() => remove(t.id)} delay={4500} autohide className={`cy-toast cy-toast-${t.type}`}>
              <Toast.Body className="d-flex align-items-start gap-2">
                <Icon size={18} className="flex-shrink-0 mt-1 cy-toast-icon" />
                <span className="flex-grow-1">{t.message}</span>
                <button type="button" className="btn-close btn-close-white btn-sm ms-2" aria-label="Close" onClick={() => remove(t.id)} />
              </Toast.Body>
            </Toast>
          );
        })}
      </ToastContainer>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
