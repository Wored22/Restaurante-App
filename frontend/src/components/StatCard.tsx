type StatTone = 'default' | 'info' | 'success' | 'destructive' | 'warning';

interface StatCardProps {
  label: string;
  value: number | string;
  tone?: StatTone;
}

const TONE_CLASSES: Record<StatTone, { box: string; text: string }> = {
  default: { box: 'border-border', text: 'text-foreground' },
  info: { box: 'border-info', text: 'text-foreground' },
  success: { box: 'border-border', text: 'text-success' },
  destructive: { box: 'border-border', text: 'text-destructive' },
  warning: { box: 'border-border', text: 'text-warning' },
};

export function StatCard({ label, value, tone = 'default' }: StatCardProps) {
  const styles = TONE_CLASSES[tone];
  return (
    <div className={`bg-card border ${styles.box} rounded-lg px-4 py-3 min-w-0`}>
      <small className={`text-xs block ${tone === 'default' || tone === 'info' ? 'text-muted-foreground' : styles.text}`}>
        {label}
      </small>
      <strong className={`text-xl font-bold ${styles.text}`}>{value}</strong>
    </div>
  );
}
