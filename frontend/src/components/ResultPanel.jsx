import styles from './ResultPanel.module.css';

const PRIORITY_META = {
  P0: { label: 'P0 Critical', color: '#ef4444' },
  P1: { label: 'P1 High',     color: '#f97316' },
  P2: { label: 'P2 Medium',   color: '#f59e0b' },
  P3: { label: 'P3 Low',      color: '#22c55e' },
};

const CATEGORY_ICONS = {
  Billing: '💳', Technical: '⚙️', Account: '👤',
  'Feature Request': '💡', Security: '🔐', Other: '📋',
};

export default function ResultPanel({ ticket }) {
  if (!ticket) return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>📬</span>
      <p>Submit a ticket to see the analysis result here.</p>
    </div>
  );

  const pMeta = PRIORITY_META[ticket.priority] || PRIORITY_META.P3;
  const icon  = CATEGORY_ICONS[ticket.category] || '📋';
  const pct   = Math.round(ticket.confidence * 100);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.dot} style={{ background: pMeta.color }} />
        <h2 className={styles.title}>Analysis Result</h2>
        {ticket.isUrgent && <span className={styles.urgentBadge}>🚨 URGENT</span>}
      </div>

      <div className={styles.grid}>
        <Stat label="Category"  value={`${icon} ${ticket.category}`} />
        <Stat label="Priority"  value={pMeta.label} valueStyle={{ color: pMeta.color }} />
        <Stat label="Confidence" value={`${pct}%`} sub={
          <div className={styles.bar}>
            <div className={styles.barFill} style={{ width: `${pct}%`, background: pMeta.color }} />
          </div>
        } />
        <Stat label="Urgency" value={ticket.isUrgent ? 'Yes' : 'No'}
              valueStyle={{ color: ticket.isUrgent ? '#ef4444' : '#22c55e' }} />
      </div>

      {ticket.keywords?.length > 0 && (
        <TagRow label="Keywords" tags={ticket.keywords} color="var(--accent)" />
      )}
      {ticket.signals?.length > 0 && (
        <TagRow label="Signals" tags={ticket.signals} color="var(--orange)" />
      )}
    </div>
  );
}

function Stat({ label, value, valueStyle, sub }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue} style={valueStyle}>{value}</span>
      {sub}
    </div>
  );
}

function TagRow({ label, tags, color }) {
  return (
    <div className={styles.tagSection}>
      <span className={styles.tagLabel}>{label}</span>
      <div className={styles.tags}>
        {tags.map((t) => (
          <span key={t} className={styles.tag} style={{ borderColor: color, color }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
