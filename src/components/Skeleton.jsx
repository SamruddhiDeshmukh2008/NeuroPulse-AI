export function Skeleton({ className = '', variant = 'rect' }) {
  const variants = {
    rect: 'h-4 w-full',
    circle: 'h-12 w-12 rounded-full',
    card: 'h-32 w-full',
    title: 'h-6 w-3/4',
    text: 'h-4 w-5/6',
  };

  return <div className={`skeleton ${variants[variant] || variants.rect} ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-6 space-y-4">
      <Skeleton variant="title" />
      <Skeleton variant="text" />
      <Skeleton variant="text" className="w-2/3" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="glass-card p-6 space-y-4">
      <Skeleton variant="title" className="w-1/3" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
