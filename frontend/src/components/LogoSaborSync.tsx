import { Link } from 'react-router-dom';
import './LogoSaborSync.css';

interface LogoSaborSyncProps {
  to?: string;
  compact?: boolean;
  className?: string;
}

export function LogoSaborSync({ to, compact = false, className = '' }: LogoSaborSyncProps) {
  const size = compact ? 26 : 30;
  const clases = `logo-sabor ${compact ? 'logo-sabor--compact' : ''} ${className}`.trim();

  const contenido = (
    <>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 3L20 19M20 3L4 19"
          stroke="var(--color-primary-vivid)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="18.5"
          cy="5.5"
          rx="2.5"
          ry="3.5"
          transform="rotate(45 18.5 5.5)"
          fill="var(--color-primary-vivid)"
        />
      </svg>
      <span>
        <span className="logo-sabor__sabor">Sabor</span>
        <span className="logo-sabor__sync">Sync</span>
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={clases}>
        {contenido}
      </Link>
    );
  }

  return <div className={clases}>{contenido}</div>;
}
