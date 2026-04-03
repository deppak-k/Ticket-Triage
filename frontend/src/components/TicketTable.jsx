import { useEffect, useState } from 'react';
import { fetchTickets } from '../api/tickets.js';
import styles from './TicketTable.module.css';

const PRIORITY_COLOR = {
  P0: '#ef4444', P1: '#f97316', P2: '#f59e0b', P3: '#22c55e',
};

const CATEGORY_ICON = {
  Billing: '💳', Technical: '⚙️', Account: '👤',
  'Feature Request': '💡', Security: '🔐', Other: '📋',
};

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60)  return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function TicketTable({ newTicket }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    fetchTickets()
      .then(setTickets)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Prepend newly analyzed ticket without refetching
  useEffect(() => {
    if (newTicket) {
      setTickets((prev) => {
        const exists = prev.some((t) => t._id === newTicket._id);
        return exists ? prev : [newTicket, ...prev];
      });
    }
  }, [newTicket]);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.dot} />
          <h2 className={styles.title}>Recent Tickets</h2>
        </div>
        <span className={styles.count}>{tickets.length} total</span>
      </div>

      {loading && <div className={styles.state}>Loading tickets…</div>}
      {error   && <div className={`${styles.state} ${styles.errState}`}>{error}</div>}
      {!loading && !error && tickets.length === 0 && (
        <div className={styles.state}>No tickets yet. Submit one above!</div>
      )}

      {tickets.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Message</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Confidence</th>
                <th>Urgent</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t, i) => (
                <tr key={t._id || i} className={styles.row}>
                  <td className={styles.idx}>{i + 1}</td>
                  <td className={styles.msg} title={t.message}>
                    {t.message.length > 60 ? t.message.slice(0, 60) + '…' : t.message}
                  </td>
                  <td>
                    <span className={styles.catBadge}>
                      {CATEGORY_ICON[t.category] || '📋'} {t.category}
                    </span>
                  </td>
                  <td>
                    <span className={styles.priBadge} style={{ color: PRIORITY_COLOR[t.priority], borderColor: PRIORITY_COLOR[t.priority] }}>
                      {t.priority}
                    </span>
                  </td>
                  <td className={styles.conf}>{Math.round(t.confidence * 100)}%</td>
                  <td>{t.isUrgent ? <span className={styles.urgentDot} title="Urgent" /> : <span className={styles.calmDot} />}</td>
                  <td className={styles.time}>{timeAgo(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
