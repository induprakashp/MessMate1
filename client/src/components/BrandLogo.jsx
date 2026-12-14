import { Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', light = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 18 : 20;
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 focus:outline-none">
      <span
        className={`flex items-center justify-center ${iconBox} ${
          light ? 'bg-white text-primary' : 'bg-primary text-white'
        } shadow-sm`}
      >
        <Utensils size={iconSize} strokeWidth={2.2} />
      </span>
      <div className="flex flex-col leading-none">
        <span className={`font-bold tracking-tight ${textSize} ${light ? 'text-white' : 'text-ink'}`}>
          MessMate
        </span>
        <span className={`text-[10px] font-medium tracking-wide ${light ? 'text-primary-light' : 'text-muted'}`}>
          Hostel Food Monitor
        </span>
      </div>
    </Link>
  );
}
