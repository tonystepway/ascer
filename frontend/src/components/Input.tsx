import React, { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon: Icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-ios-muted mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            className={`
              glass-light w-full px-4 py-2.5 rounded-ios text-white
              placeholder:text-ios-muted/50
              focus:outline-none focus:ring-2 focus:ring-ios-blue/50 focus:border-ios-blue/50
              disabled:opacity-50 disabled:cursor-not-allowed
              ${Icon ? 'pl-10' : ''}
              ${error ? 'border-ios-red/50 focus:ring-ios-red/50 focus:border-ios-red' : ''}
              ${className}
            `}
            {...props}
          />
          {Icon && (
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ios-muted" />
          )}
        </div>
        {error && (
          <p className="mt-1 text-sm text-ios-red">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-ios-muted mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`
            glass-light w-full px-4 py-2.5 rounded-ios text-white
            placeholder:text-ios-muted/50
            focus:outline-none focus:ring-2 focus:ring-ios-blue/50 focus:border-ios-blue/50
            disabled:opacity-50 disabled:cursor-not-allowed
            resize-none
            ${error ? 'border-ios-red/50 focus:ring-ios-red/50 focus:border-ios-red' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-ios-red">{error}</p>
        )}
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';
