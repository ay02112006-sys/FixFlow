import React, { createContext, useContext, useEffect, useState } from "react";
import { FiCheckCircle, FiX } from "react-icons/fi";

const Toast = createContext(null);
export const useToast = () => useContext(Toast);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timeout);
  }, [toast]);
  return (
    <Toast.Provider value={(message) => setToast({ message })}>
      {children}
      <div className="toast-region" role="status">
        {toast && (
          <div className="toast">
            <FiCheckCircle />
            <span>{toast.message}</span>
            <button
              className="icon-button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              <FiX />
            </button>
          </div>
        )}
      </div>
    </Toast.Provider>
  );
}
