import { useState } from 'react';
import SubmitForm  from './components/SubmitForm.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import TicketTable from './components/TicketTable.jsx';
import styles from './App.module.css';

export default function App() {
  const [lastResult, setLastResult] = useState(null);
  const [newTicket,  setNewTicket]  = useState(null);

  return (
    <div className={styles.layout}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>▲</span>
          <span className={styles.logoText}>TriageAI</span>
        </div>
        <p className={styles.tagline}>Intelligent Support Ticket Classifier</p>
      </header>

      {/* Top panel: submit + result side by side */}
      <main className={styles.main}>
        <div className={styles.topGrid}>
          <SubmitForm
            onResult={setLastResult}
            onNewTicket={setNewTicket}
          />
          <ResultPanel ticket={lastResult} />
        </div>

        {/* History table */}
        <TicketTable newTicket={newTicket} />
      </main>

      <footer className={styles.footer}>
        Built with MERN · No external AI APIs · Local NLP only
      </footer>
    </div>
  );
}
