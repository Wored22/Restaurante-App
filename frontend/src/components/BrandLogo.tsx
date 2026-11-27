import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ to, compact = false, className = '' }: BrandLogoProps) {
  const size = compact ? 26 : 30;
  const textSize = compact ? 'text-xl' : 'text-2xl';
  const classes = `inline-flex items-center ${compact ? 'gap-2' : 'gap-2.5'} ${textSize} font-extrabold select-none no-underline ${className}`.trim();

  const content = (
    <>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 3L20 19M20 3L4 19"
          className="stroke-brand-orange"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="18.5"
          cy="5.5"
          rx="2.5"
          ry="3.5"
          transform="rotate(45 18.5 5.5)"
          className="fill-brand-orange"
        />
      </svg>
      <span>
        <span className="text-brand-yellow">Sabor</span>
        <span className="text-brand-orange">Sync</span>
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}
