import { createContext, useContext, useState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, XCircle, Info, X } from "lucide-react";

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [alert, setAlert] = useState(null);

  const showAlert = ({
    type = "info",
    title = "MovieNexus",
    message = "",
    confirmText = "CONTINUE",
    cancelText = "CANCEL",
    showCancel = false,
    onConfirm,
  }) => {
    setAlert({
      type,
      title,
      message,
      confirmText,
      cancelText,
      showCancel,
      onConfirm,
    });
  };

  const closeAlert = () => setAlert(null);

  const handleConfirm = () => {
    const callback = alert?.onConfirm;
    closeAlert();
    callback?.();
  };

  useEffect(() => {
    if (!alert) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeAlert();
      if (event.key === "Enter") handleConfirm();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [alert]);

  const alertConfig = {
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
      label: "CONFIRMATION REQUIRED",
    },
    info: {
      icon: Info,
      label: "INFORMATION",
    },
  };

  const config = alert ? alertConfig[alert.type] || alertConfig.info : null;
  const Icon = config?.icon;

  return (
    <AlertContext.Provider value={{ showAlert, closeAlert }}>
      {children}

      {alert && (
        <div
          className="cin-alert-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAlert();
          }}
        >
          <div
            className={`cin-alert-modal cin-alert-${alert.type}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cin-alert-title"
            aria-describedby="cin-alert-message"
          >
            <div className="cin-alert-topline" />

            <button
              className="cin-alert-close"
              onClick={closeAlert}
              aria-label="Close alert"
            >
              <X size={18} />
            </button>

            <div className="cin-alert-content">
              <div className="cin-alert-icon">
                <Icon size={29} strokeWidth={1.8} />
              </div>

              <div className="cin-alert-text">
                <span className="cin-alert-label">{config.label}</span>

                <h2 id="cin-alert-title">{alert.title}</h2>

                <p id="cin-alert-message">{alert.message}</p>
              </div>
            </div>

            <div className="cin-alert-footer">
              <span className="cin-alert-brand">
                CINE<span>MORA</span>
              </span>

              <div className="cin-alert-actions">
                {alert.showCancel && (
                  <button className="cin-alert-cancel" onClick={closeAlert}>
                    {alert.cancelText}
                  </button>
                )}

                <button className="cin-alert-confirm" onClick={handleConfirm}>
                  {alert.confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAlert must be used inside AlertProvider");
  }

  return context;
}
