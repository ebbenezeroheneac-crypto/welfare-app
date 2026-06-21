import { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, useState } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Eye, EyeOff } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Card({ children, className = '', padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <div className={cn('bg-white rounded-3xl shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60', padded && 'p-6', className)}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon }: { title: string; subtitle?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight uppercase tracking-tight">{title}</h3>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; icon?: ReactNode; showRequiredMark?: boolean; capitalize?: boolean }) {
  const { label, hint, icon, className = '', required, showRequiredMark = true, type, capitalize = true, ...rest } = props;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (capitalize && type !== 'email' && type !== 'password' && type !== 'date') {
      e.target.value = e.target.value.toUpperCase();
    }
    if (props.onChange) props.onChange(e);
  };

  return (
    <div>
      {label && (
        <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
          {label}
          {required && showRequiredMark && <span className="text-rose-600 font-bold ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>}
        <input
          {...rest}
          type={inputType}
          required={required}
          onChange={handleChange}
          className={cn(
            'w-full px-4 py-3 text-sm border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50 transition placeholder:text-slate-400',
            capitalize && type !== 'email' && type !== 'password' && type !== 'date' && 'uppercase',
            icon && 'pl-10',
            isPassword && 'pr-12',
            className
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; options: { value: string; label: string }[] }) {
  const { label, options, className = '', required, ...rest } = props;
  return (
    <div>
      {label && (
        <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
          {label}
          {required && <span className="text-rose-600 font-bold ml-1">*</span>}
        </label>
      )}
      <select
        {...rest}
        required={required}
        className={cn(
          'w-full px-4 py-3 text-sm border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50 transition appearance-none cursor-pointer uppercase',
          className
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; capitalize?: boolean }) {
  const { label, className = '', required, capitalize = true, ...rest } = props;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (capitalize) {
      e.target.value = e.target.value.toUpperCase();
    }
    if (props.onChange) props.onChange(e);
  };

  return (
    <div>
      {label && (
        <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
          {label}
          {required && <span className="text-rose-600 font-bold ml-1">*</span>}
        </label>
      )}
      <textarea
        {...rest}
        required={required}
        onChange={handleChange}
        className={cn(
          'w-full px-4 py-3 text-sm border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50 transition resize-none placeholder:text-slate-400',
          capitalize && 'uppercase',
          className
        )}
      />
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  size = 'md',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'soft'; size?: 'sm' | 'md' | 'lg' }) {
  const variants = {
    primary: 'bg-gradient-to-br from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg shadow-emerald-600/25',
    secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700',
    danger: 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg shadow-red-500/25',
    ghost: 'text-emerald-700 hover:bg-emerald-50',
    soft: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };
  return (
    <button {...rest} className={cn('inline-flex items-center justify-center gap-2 font-bold rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] uppercase tracking-wider', variants[variant], sizes[size], className)}>
      {children}
    </button>
  );
}

export function Badge({ children, color = 'slate', className = '' }: { children: ReactNode; color?: 'slate' | 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'amber' | 'emerald' | 'rose'; className?: string }) {
  const colors = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    rose: 'bg-rose-100 text-rose-700',
    yellow: 'bg-amber-100 text-amber-700',
    amber: 'bg-amber-100 text-amber-700',
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
  };
  return <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider', colors[color], className)}>{children}</span>;
}

export function StatCard({ label, value, icon, color = 'emerald', trend, sub }: { label: string; value: string | number; icon: ReactNode; color?: 'emerald' | 'blue' | 'amber' | 'purple' | 'rose' | 'slate'; trend?: string; sub?: string }) {
  const bgColors = {
    emerald: 'from-emerald-500 to-emerald-600',
    blue: 'from-blue-500 to-blue-600',
    amber: 'from-amber-500 to-amber-600',
    purple: 'from-purple-500 to-purple-600',
    rose: 'from-rose-500 to-rose-600',
    slate: 'from-slate-500 to-slate-600',
  };
  const softColors = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
    rose: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-50 text-slate-600',
  };
  return (
    <div className="bg-white rounded-3xl p-6 shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60 relative overflow-hidden group hover:shadow-[0_8px_30px_rgba(15,76,59,0.1)] transition-shadow">
      <div className={cn('absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-10', `bg-gradient-to-br ${bgColors[color]}`)} />
      <div className="flex items-start justify-between relative">
        <div className="flex-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight uppercase">{value}</p>
          {trend && <p className="text-xs font-bold text-emerald-600 mt-2 uppercase">{trend}</p>}
          {sub && <p className="text-[11px] text-slate-500 mt-1 uppercase">{sub}</p>}
        </div>
        <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm', softColors[color])}>
          <div className="text-[22px]">{icon}</div>
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'md', icon }: { open: boolean; onClose: () => void; title: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; icon?: ReactNode }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.15s_ease]" onClick={onClose}>
      <div className={cn('bg-white rounded-3xl shadow-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-[slideUp_0.2s_ease]', sizes[size])} onClick={(e) => e.stopPropagation()}>
        <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                {icon}
              </div>
            )}
            <h3 className="text-lg font-bold text-slate-900 tracking-tight uppercase">{title}</h3>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-2xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition">
            <span className="text-2xl leading-none">×</span>
          </button>
        </div>
        <div className="p-7 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ message, icon, title }: { message: string; icon?: ReactNode; title?: string }) {
  return (
    <div className="py-16 text-center">
      <div className="inline-flex w-20 h-20 rounded-full bg-emerald-50 items-center justify-center text-emerald-600 text-4xl mb-4">
        {icon || '📭'}
      </div>
      {title && <p className="text-base font-bold text-slate-800 mb-1 uppercase tracking-wider">{title}</p>}
      <p className="text-sm text-slate-500 max-w-sm mx-auto uppercase">{message}</p>
    </div>
  );
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto -mx-6">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-y border-slate-100">
            {headers.map((h) => (
              <th key={h} className="text-left px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">{children}</tbody>
      </table>
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2 text-[11px] font-bold rounded-2xl transition-all uppercase tracking-wider',
        active ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-lg shadow-emerald-600/25' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      )}
    >
      {children}
    </button>
  );
}

export function ActionButton({ children, onClick, variant = 'ghost', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'ghost' | 'danger' | 'primary' | 'soft'; className?: string }) {
  const variants = {
    ghost: 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50',
    danger: 'text-slate-600 hover:text-rose-700 hover:bg-rose-50',
    primary: 'text-emerald-700 hover:bg-emerald-50',
    soft: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  };
  return (
    <button onClick={onClick} className={cn('px-3 py-1.5 text-[11px] font-bold rounded-xl transition uppercase tracking-wider', variants[variant], className)}>
      {children}
    </button>
  );
}
