import { Skeleton } from '@/components/ui/Skeleton';

export function LoadingFallback() {
  return (
    <div
      aria-busy="true"
      className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8"
    >
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-32 w-full rounded-lg" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
    </div>
  );
}

export function LoadingScreen() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center">
      <LoadingFallback />
    </main>
  );
}
