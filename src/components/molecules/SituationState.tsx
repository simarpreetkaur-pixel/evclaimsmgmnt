import ErrorCard from '@/components/molecules/ErrorCard';
import { Button } from '@/components/ui/button';

export function RegionFailure({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-8">
      <ErrorCard title={title} description={description} className="h-auto max-w-xl border-none shadow-none" />
      <Button type="button" variant="outline" className="h-9 rounded-[6px] px-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function AttentionNotice({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-5 py-4" role="status">
      <p className="text-sm font-semibold text-pagination-text">{title}</p>
      <p className="mt-1 text-sm text-pagination-text-muted">{body}</p>
    </div>
  );
}
