'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/admin/utils';

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
};

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white shadow-sm shadow-primary/25 hover:bg-blue-700 focus-visible:ring-primary/30',
  secondary:
    'border border-border bg-white text-midnight_text hover:border-primary hover:text-primary focus-visible:ring-primary/20',
  ghost:
    'text-grey hover:bg-section hover:text-midnight_text focus-visible:ring-primary/20',
  danger:
    'border border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100 focus-visible:ring-rose-200',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 px-3 text-xs',
  md: 'h-11 gap-2 px-4 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {icon && <Icon icon={icon} width={size === 'sm' ? 16 : 18} height={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: string;
  label: string;
  tone?: 'default' | 'danger' | 'primary';
};

export function IconButton({
  icon,
  label,
  tone = 'default',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  const tones = {
    default:
      'text-grey hover:bg-section hover:text-midnight_text',
    danger: 'text-rose-500 hover:bg-rose-50 hover:text-rose-600',
    primary: 'text-primary hover:bg-primary/10',
  };

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20',
        tones[tone],
        className,
      )}
      {...props}
    >
      <Icon icon={icon} width={18} height={18} />
    </button>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

type BadgeTone = 'blue' | 'slate' | 'green' | 'amber' | 'violet' | 'rose' | 'sky';

const badgeTones: Record<BadgeTone, string> = {
  blue: 'bg-primary/10 text-primary ring-primary/15',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export function Badge({
  children,
  tone = 'slate',
  icon,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ring-inset',
        badgeTones[tone],
        className,
      )}
    >
      {icon && <Icon icon={icon} width={13} height={13} />}
      {children}
    </span>
  );
}

/* ---------------------------------- Fields --------------------------------- */

export const inputClass =
  'w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-midnight_text outline-none transition placeholder:text-grey/55 focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-section disabled:text-grey';

export function Field({
  label,
  htmlFor,
  hint,
  required,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-[0.8rem] font-semibold text-midnight_text"
      >
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-500">{error}</p>
      ) : (
        hint && <p className="text-xs text-grey">{hint}</p>
      )}
    </div>
  );
}

/* ---------------------------------- Toggle --------------------------------- */

export function Toggle({
  checked,
  onChange,
  label,
  hideLabel,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-full text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-50',
        hideLabel ? '' : 'pr-1',
      )}
    >
      <span
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-slate-300',
        )}
      >
        <span
          className={cn(
            'inline-block h-[1.125rem] w-[1.125rem] transform rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[1.4rem]' : 'translate-x-1',
          )}
        />
      </span>
      {!hideLabel && (
        <span className={checked ? 'text-primary' : 'text-grey'}>
          {checked ? 'Visible' : 'Masqué'}
        </span>
      )}
    </button>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'lg' | 'xl';
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const sizes = {
    sm: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Fermer la fenêtre"
        onClick={onClose}
        className="absolute inset-0 bg-midnight_text/45 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        className={cn(
          'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-modal-in sm:rounded-3xl',
          sizes[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <h2
              id="admin-modal-title"
              className="text-lg font-bold tracking-tight text-midnight_text"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-grey">{description}</p>
            )}
          </div>
          <IconButton icon="solar:close-circle-linear" label="Fermer" onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 bg-section/60 px-5 py-4 sm:px-7">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/* -------------------------------- PageHeader ------------------------------- */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-midnight_text sm:text-[1.7rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-grey">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/* --------------------------------- StatCard -------------------------------- */

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'blue',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: string;
  tone?: 'blue' | 'green' | 'violet' | 'amber';
}) {
  const tones = {
    blue: 'bg-primary/10 text-primary',
    green: 'bg-emerald-50 text-emerald-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service">
      <div className="flex items-center justify-between gap-3">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}>
          <Icon icon={icon} width={20} height={20} />
        </span>
        {hint && <span className="text-[0.68rem] font-semibold text-grey">{hint}</span>}
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-midnight_text">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-grey">{label}</p>
    </div>
  );
}

/* -------------------------------- EmptyState ------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white/70 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon icon={icon} width={26} height={26} />
      </span>
      <h3 className="mt-4 text-base font-bold text-midnight_text">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-grey">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ----------------------------------- Toast --------------------------------- */

type ToastTone = 'success' | 'info' | 'error';
type ToastItem = { id: number; message: string; tone: ToastTone };

const ToastContext = createContext<((message: string, tone?: ToastTone) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[120] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg animate-modal-in',
              toast.tone === 'success' && 'border-emerald-200 bg-white text-emerald-700',
              toast.tone === 'info' && 'border-primary/20 bg-white text-midnight_text',
              toast.tone === 'error' && 'border-rose-200 bg-white text-rose-600',
            )}
          >
            <Icon
              icon={
                toast.tone === 'success'
                  ? 'solar:check-circle-bold'
                  : toast.tone === 'error'
                    ? 'solar:danger-circle-bold'
                    : 'solar:info-circle-bold'
              }
              width={20}
              height={20}
            />
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast doit être utilisé dans ToastProvider.');
  }
  return context;
}
