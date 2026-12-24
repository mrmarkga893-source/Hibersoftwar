'use client';

import { useEffect, type ReactNode } from 'react';
import { Icon } from './Icon';

export function PortalModal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-[740px] overflow-y-auto rounded-2xl border border-line bg-white shadow-[0_24px_70px_rgba(14,26,48,0.28)]">
        <div className="flex items-start justify-between gap-3 border-b border-line bg-[#f8faff] px-6 py-4">
          <div>
            <h2 className="font-display text-[1.15rem] font-bold text-ink">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-[0.84rem] text-mute">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="grid size-8 flex-none place-items-center rounded-lg border border-line bg-white text-mute transition hover:border-brand hover:text-brand"
          >
            <Icon name="x" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
