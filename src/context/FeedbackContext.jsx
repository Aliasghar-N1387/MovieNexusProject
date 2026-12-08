import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, TriangleAlert, X } from 'lucide-react';

const FeedbackContext = createContext(null);
const styles = {
  success: { icon: CheckCircle2, color: 'text-emerald-400', border: 'border-emerald-400/25' },
  error: { icon: AlertCircle, color: 'text-rose-400', border: 'border-rose-400/25' },
  warning: { icon: TriangleAlert, color: 'text-amber-300', border: 'border-amber-300/25' },
  info: { icon: Info, color: 'text-sky-300', border: 'border-sky-300/25' },
  loading: { icon: Loader2, color: 'text-gold', border: 'border-gold/25' },
};

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((message, type = 'info', options = {}) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const item = { id, message, type: styles[type] ? type : 'info' };
    setToasts((items) => [...items.slice(-3), item]);
    const duration = options.duration ?? (type === 'loading' ? 0 : 3600);
    if (duration > 0) timers.current.set(id, window.setTimeout(() => dismiss(id), duration));
    return id;
  }, [dismiss]);

  const confirm = useCallback((options = {}) => new Promise((resolve) => {
    if (resolver.current) resolver.current(false);
    resolver.current = resolve;
    setDialog({
      title: options.title || 'Are you sure?',
      message: options.message || 'This action cannot be undone.',
      confirmText: options.confirmText || 'Confirm',
      cancelText: options.cancelText || 'Cancel',
      tone: options.tone || 'danger',
    });
  }), []);

  const closeDialog = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  };

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  return (
    <FeedbackContext.Provider value={{ toast, confirm, dismiss }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-20 z-[120] flex w-[min( calc(100vw-2rem),24rem)] flex-col gap-3 sm:right-6" aria-live="polite" aria-atomic="false">
        {toasts.map((item) => {
          const config = styles[item.type];
          const Icon = config.icon;
          return (
            <div key={item.id} role={item.type === 'error' ? 'alert' : 'status'} className={`feedback-toast pointer-events-auto flex items-start gap-3 rounded-2xl border ${config.border} bg-[#141418]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl`}>
              <Icon size={20} className={`mt-0.5 shrink-0 ${config.color} ${item.type === 'loading' ? 'animate-spin' : ''}`} />
              <p className="flex-1 text-sm leading-6 text-zinc-100">{item.message}</p>
              <button onClick={() => dismiss(item.id)} aria-label="Dismiss notification" className="rounded-lg p-1 text-zinc-500 transition hover:bg-white/10 hover:text-white"><X size={16} /></button>
            </div>
          );
        })}
      </div>
      {dialog && (
        <div className="fixed inset-0 z-[130] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) closeDialog(false); }}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="feedback-dialog-title" aria-describedby="feedback-dialog-message" className="feedback-dialog w-full max-w-md rounded-3xl border border-white/10 bg-[#151519] p-6 shadow-2xl shadow-black/70 sm:p-7">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-crimson/10 text-crimson"><TriangleAlert size={23} /></div>
            <h2 id="feedback-dialog-title" className="font-display text-xl font-bold text-white">{dialog.title}</h2>
            <p id="feedback-dialog-message" className="mt-2 text-sm leading-6 text-zinc-400">{dialog.message}</p>
            <div className="mt-7 flex justify-end gap-3">
              <button onClick={() => closeDialog(false)} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/30 hover:text-white">{dialog.cancelText}</button>
              <button onClick={() => closeDialog(true)} className={`rounded-full px-5 py-2.5 text-sm font-semibold text-white transition ${dialog.tone === 'danger' ? 'bg-crimson hover:bg-crimson-deep' : 'bg-gold text-black hover:bg-gold-soft'}`}>{dialog.confirmText}</button>
            </div>
          </section>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error('useFeedback must be used inside FeedbackProvider');
  return value;
}
