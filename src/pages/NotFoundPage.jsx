import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 animate-fade-in">
      <div className="text-center">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <span className="text-[120px] sm:text-[160px] font-extrabold gradient-text leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg)] via-transparent to-transparent" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)] mb-3">
          Page Not Found
        </h1>
        <p className="text-[var(--color-text-secondary)] max-w-md mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s
          get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/">
            <Button className="flex items-center gap-2">
              <Home size={18} />
              Go Home
            </Button>
          </Link>
          <button onClick={() => window.history.back()}>
            <Button variant="secondary" className="flex items-center gap-2">
              <ArrowLeft size={18} />
              Go Back
            </Button>
          </button>
        </div>
      </div>
    </div>
  );
}
