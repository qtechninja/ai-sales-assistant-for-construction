export function LoadingSpinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  return (
    <div className={`${s} border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin`} />
  );
}

export function LoadingPage() {
  return (
    <div className="flex items-center justify-center py-24">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export function SkeletonLine({ w = 'w-full' }) {
  return <div className={`h-4 bg-gray-100 rounded animate-pulse ${w}`} />;
}

export function SkeletonCard() {
  return (
    <div className="card card-body space-y-3">
      <SkeletonLine w="w-2/3" />
      <SkeletonLine w="w-1/2" />
      <SkeletonLine />
    </div>
  );
}
