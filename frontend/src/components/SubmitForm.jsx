import { useState } from 'react';
import styles from './SubmitForm.module.css';

export default function SubmitForm({ onResult, onNewTicket }) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { analyzeTicket } = await import('../api/tickets.js');
      const result = await analyzeTicket(message.trim());
      onResult(result);
      onNewTicket(result);
      setMessage('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const charCount = message.length;
  const overLimit = charCount > 5000;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.dot} />
        <h2 className={styles.title}>New Ticket</h2>
      </div>

      <textarea
        className={styles.textarea}
        placeholder="Describe your issue in detail…"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={6}
        disabled={loading}
      />

      <div className={styles.meta}>
        <span className={`${styles.charCount} ${overLimit ? styles.over : ''}`}>
          {charCount} / 5000
        </span>
        {error && <span className={styles.error}>{error}</span>}
      </div>

      <button
        className={styles.btn}
        onClick={handleSubmit}
        disabled={loading || !message.trim() || overLimit}
      >
        {loading ? (
          <><span className={styles.spinner} /> Analyzing…</>
        ) : (
          'Analyze Ticket →'
        )}
      </button>
    </div>
  );
}
