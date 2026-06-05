import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ className = '', size = 32 }: { className?: string; size?: number }) {
  return (
    <div className={`p-8 flex items-center justify-center ${className}`}>
      <Loader2 className="animate-spin text-primary" size={size} />
    </div>
  );
}
