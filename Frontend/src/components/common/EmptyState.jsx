import { UtensilsCrossed } from 'lucide-react';

export function EmptyState({
  icon: Icon = UtensilsCrossed,
  title = 'No data available',
  description = 'Nothing to show here yet.',
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}

export default EmptyState;
