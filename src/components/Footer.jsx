import { Brain, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold gradient-text">NeuroPulse Lite</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-[var(--color-text-secondary)]">
            <Link to="/" className="hover:text-[var(--color-text)] transition-colors">Home</Link>
            <Link to="/settings" className="hover:text-[var(--color-text)] transition-colors">Privacy</Link>
          </div>

          <p className="flex items-center gap-1 text-xs text-[var(--color-text-secondary)]">
            Made with <Heart size={12} className="text-red-500 fill-red-500" /> for mental wellness
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--color-border)]">
          <p className="text-xs text-center text-[var(--color-text-secondary)] max-w-2xl mx-auto">
            Emergency crisis helplines: AASRA at 9820466726 | Vandrevala Foundation at 1860-2662-345 (24/7).
          </p>
        </div>
      </div>
    </footer>
  );
}
