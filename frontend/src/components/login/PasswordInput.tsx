'use client';

import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState, type InputHTMLAttributes } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: string;
  label?: string;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ error, label = 'Password', id = 'password', className = '', ...rest }, ref) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-bold text-ink mb-2"
        >
          {label}
        </label>
        <div className="relative">
          <input
            id={id}
            ref={ref}
            type={isVisible ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`w-full bg-white border-2 rounded-lg px-4 py-3 pr-12 text-sm text-ink placeholder:text-neutral-400 transition-colors focus:outline-none ${
              error
                ? 'border-primary focus:border-primary'
                : 'border-cream-200 focus:border-primary'
            } ${className}`}
            {...rest}
          />
          <button
            type="button"
            onClick={() => setIsVisible((v) => !v)}
            aria-label={isVisible ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-primary transition-colors focus:outline-none focus-visible:text-primary"
          >
            {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && (
          <p id={`${id}-error`} className="text-xs text-primary mt-1.5" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
