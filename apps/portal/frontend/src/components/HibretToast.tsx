'use client';

interface HibretToastProps {
  message: string;
  onClose: () => void;
}

type StatusVariant = 'error' | 'delete' | 'update' | 'success';

interface StatusConfig {
  variant: StatusVariant;
  title: string;
  pill: string;
  haloBg: string;
  dotBg: string;
  circleBg: string;
  pillBg: string;
  pillText: string;
  buttonBg: string;
}

function resolveStatus(message: string): StatusConfig {
  if (
    /wrong|error|failed|could not|sign in again|required|invalid|cannot|unable|exceeds|max/i.test(
      message,
    )
  ) {
    return {
      variant: 'error',
      title: 'Action Needed',
      pill: 'Status: Attention Required',
      haloBg: 'bg-rose-100',
      dotBg: 'bg-rose-200',
      circleBg: 'bg-gradient-to-br from-rose-500 to-red-600',
      pillBg: 'bg-rose-50',
      pillText: 'text-rose-700',
      buttonBg:
        'bg-gradient-to-r from-rose-600 to-red-600 shadow-[0_10px_22px_rgba(225,29,72,0.28)]',
    };
  }

  if (/removed|deleted|revoked/i.test(message)) {
    const isDeleted = /deleted/i.test(message);
    return {
      variant: 'delete',
      title: isDeleted ? 'Deleted' : 'Removed',
      pill: isDeleted ? 'Status: Item Deleted' : 'Status: Item Removed',
      haloBg: 'bg-rose-100',
      dotBg: 'bg-rose-200',
      circleBg: 'bg-gradient-to-br from-rose-500 to-orange-600',
      pillBg: 'bg-rose-50',
      pillText: 'text-rose-700',
      buttonBg:
        'bg-gradient-to-r from-slate-800 to-slate-900 shadow-[0_10px_22px_rgba(15,23,42,0.25)]',
    };
  }

  if (
    /updated|edited|saved|renamed|refreshed|reminder|moved|hidden|shown|changed|noted/i.test(
      message,
    )
  ) {
    const isReminder = /reminder/i.test(message);
    return {
      variant: 'update',
      title: isReminder ? 'Reminder Sent' : 'Updated',
      pill: isReminder ? 'Status: Notification Sent' : 'Status: Changes Saved',
      haloBg: 'bg-blue-100',
      dotBg: 'bg-blue-200',
      circleBg: 'bg-gradient-to-br from-[#2f5bff] to-[#4b74ff]',
      pillBg: 'bg-blue-50',
      pillText: 'text-brand',
      buttonBg:
        'bg-gradient-to-r from-[#2f5bff] to-[#4b74ff] shadow-[0_10px_22px_rgba(47,91,255,0.28)]',
    };
  }

  return {
    variant: 'success',
    title: 'Success!',
    pill: 'Status: Completed Successfully',
    haloBg: 'bg-emerald-100',
    dotBg: 'bg-emerald-200',
    circleBg: 'bg-gradient-to-br from-emerald-400 to-green-600',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-700',
    buttonBg:
      'bg-gradient-to-r from-[#2f5bff] to-[#4b74ff] shadow-[0_10px_22px_rgba(47,91,255,0.28)]',
  };
}

export function HibretToast({ message, onClose }: HibretToastProps) {
  if (!message) return null;
  const cfg = resolveStatus(message);

  return (
    <div
      id="ts"
      role="status"
      aria-live="polite"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1a30]/35 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[360px] rounded-[24px] border border-line bg-white px-6 pb-6 pt-5 text-center shadow-[0_24px_60px_rgba(14,26,48,0.24)]"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-2.5 py-1 text-[0.72rem] font-extrabold tracking-wide text-brand">
            <span className="grid size-4 place-items-center rounded-md bg-brand text-[0.65rem] font-black text-white">
              H
            </span>
            Hibret Status
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close status message"
            className="grid size-8 place-items-center rounded-full text-[1.15rem] font-bold text-mute transition hover:bg-tint hover:text-ink"
          >
            ×
          </button>
        </div>

        <div className="relative mx-auto my-2 flex size-24 items-center justify-center">
          <span className={`absolute right-1 top-2 size-2 rounded-full ${cfg.dotBg}`} />
          <span className={`absolute left-1 top-5 size-1.5 rounded-full ${cfg.dotBg}`} />
          <span className={`absolute bottom-3 left-2 size-2.5 rounded-full ${cfg.dotBg}`} />
          <span className={`absolute bottom-2 right-3 size-1.5 rounded-full ${cfg.dotBg}`} />

          <div className={`grid size-20 place-items-center rounded-full p-2 ${cfg.haloBg}`}>
            <div
              className={`grid size-full place-items-center rounded-full text-white shadow-md ${cfg.circleBg}`}
            >
              {cfg.variant === 'error' ? (
                <span className="text-[2rem] font-black leading-none">!</span>
              ) : cfg.variant === 'delete' ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-8"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              ) : cfg.variant === 'update' ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-8"
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-9"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
        </div>

        <h3 className="mt-2 font-display text-[1.45rem] font-extrabold tracking-tight text-ink">
          {cfg.title}
        </h3>
        <p className="mt-1.5 text-[0.95rem] font-semibold leading-relaxed text-mute">
          {message}
        </p>

        <div className="mt-3 flex justify-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.74rem] font-bold ${cfg.pillBg} ${cfg.pillText}`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {cfg.pill}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`mt-5 w-full rounded-xl px-5 py-2.5 text-[0.95rem] font-bold text-white transition hover:brightness-105 active:scale-[0.99] ${cfg.buttonBg}`}
        >
          Done
        </button>
      </div>
    </div>
  );
}
