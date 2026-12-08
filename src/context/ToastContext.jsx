import { createContext, useContext, useState, useRef, useEffect } from "react";

import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const configs = {
  success: {
    icon: CheckCircle2,
    label: "SUCCESS",
  },
  error: {
    icon: XCircle,
    label: "ERROR",
  },
  warning: {
    icon: AlertTriangle,
    label: "WARNING",
  },
  info: {
    icon: Info,
    label: "INFORMATION",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});
  const exitTimers = useRef({});
  const nextId = useRef(0);

  const removeToast = (id) => {
    clearTimeout(timers.current[id]);
    clearTimeout(exitTimers.current[id]);

    delete timers.current[id];
    delete exitTimers.current[id];

    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const dismissToast = (id) => {
    clearTimeout(timers.current[id]);

    setToasts((current) =>
      current.map((toast) =>
        toast.id === id ? { ...toast, leaving: true } : toast,
      ),
    );

    exitTimers.current[id] = setTimeout(() => {
      removeToast(id);
    }, 250);
  };

  const showToast = ({
    type = "info",
    title,
    message = "",
    duration = 4000,
  }) => {
    const id = ++nextId.current;

    const config = configs[type] || configs.info;

    const toast = {
      id,
      type: configs[type] ? type : "info",
      title: title || config.label,
      message,
      duration,
      leaving: false,
    };

    setToasts((current) => [...current, toast]);

    if (duration > 0) {
      timers.current[id] = setTimeout(() => {
        dismissToast(id);
      }, duration);
    }

    return id;
  };

  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearTimeout);
      Object.values(exitTimers.current).forEach(clearTimeout);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="cin-toast-container">
        {toasts.map((toast) => {
          const config = configs[toast.type];
          const Icon = config.icon;

          return (
            <div
              key={toast.id}
              className={`cin-toast cin-toast-${toast.type} ${
                toast.leaving ? "cin-toast-leaving" : ""
              }`}
              role={toast.type === "error" ? "alert" : "status"}
              aria-live={toast.type === "error" ? "assertive" : "polite"}
            >
              <div className="cin-toast-accent" />

              <div className="cin-toast-icon">
                <Icon size={22} strokeWidth={1.8} />
              </div>

              <div className="cin-toast-content">
                <span className="cin-toast-label">{toast.title}</span>

                <p>{toast.message}</p>
              </div>

              <button
                type="button"
                className="cin-toast-close"
                onClick={() => dismissToast(toast.id)}
                aria-label="Close notification"
              >
                <X size={16} />
              </button>

              {toast.duration > 0 && (
                <div className="cin-toast-progress">
                  <span
                    style={{
                      "--toast-duration": `${toast.duration}ms`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
