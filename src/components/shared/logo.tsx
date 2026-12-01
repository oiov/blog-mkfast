import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-orange text-ink shadow-brutal-xs',
        className
      )}
    >
      <img
        src="/logo.png"
        alt=""
        width={32}
        height={32}
        className="size-8 rounded"
      />
    </span>
  );
}
