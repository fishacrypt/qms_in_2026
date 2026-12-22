import { useState } from "react";
import { ArrowUpRight, ShieldCheck, ExternalLink, Activity, CalendarDays, ArrowDownLeft, ArrowUpRight as SendIcon } from "lucide-react";
import { getWalletYearStats, type WalletYearStats } from "./lib/qms";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function App() {
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<WalletYearStats | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = address.trim();
    setStats(null);
    if (!ADDRESS_PATTERN.test(normalized)) {
      setMessage("Enter a valid 42-character wallet address.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const result = await getWalletYearStats(normalized);
      setStats(result);
      setMessage(result.partial
        ? "Showing a partial history: the explorer pagination limit was reached."
        : result.totalTransactions === 0
          ? "No 2026 transactions were found for this address."
          : "Your 2026 QMS Testnet activity is ready.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to retrieve wallet history. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="motion-card" aria-label="Year on QMS introduction">
        <div className="intro-animation" aria-hidden="true">
          <div className="fall-mark fall-one" /><div className="fall-mark fall-two" />
          <div className="fall-mark fall-three" /><div className="fall-mark fall-four" />
          <div className="intro-center-mark" />
        </div>
        <div className="brand-row">
          <img className="qms-logo" src="/qms-logo.svg" alt="QMS" />
          <img className="santa-hat" src="/santa-hat.svg" alt="" aria-hidden="true" />
        </div>
        <div className="grid-art" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => <i key={i} />)}
          <span className="grid-arc grid-arc-one" /><span className="grid-arc grid-arc-two" />
        </div>
        <div className="title-lockup">
          <p className="kicker">2026 · QMS TESTNET</p>
          <h1>Your Year<br />on QMS</h1>
        </div>
      </section>

      <section className="lookup-section">
        <div className="lookup-copy">
          <span className="section-label">YOUR ON-CHAIN STORY</span>
          <h2>Every block holds a moment.</h2>
          <p>Enter your public QMS Testnet wallet address to explore your 2026 activity recap.</p>
        </div>
        <form className="lookup-form" onSubmit={submitAddress}>
          <label htmlFor="wallet-address">QMS TESTNET WALLET ADDRESS</label>
          <div className="input-row">
            <input id="wallet-address" value={address} onChange={(event) => { setAddress(event.target.value); setMessage(""); setStats(null); }} placeholder="0x..." autoComplete="off" spellCheck={false} />
            <button type="submit" aria-label="Continue" disabled={loading}>{loading ? <span className="button-spinner" /> : <ArrowUpRight size={21} />}</button>
          </div>
          <div className="privacy-note"><ShieldCheck size={14} /> Public address only. No wallet connection or signing.</div>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
      </section>

      {stats && (
        <section className="recap-results" aria-live="polite">
          <div className="recap-heading">
            <div><span className="section-label">YOUR 2026 RECAP</span><h2>Here’s your year on QMS.</h2></div>
            <a href={stats.explorerUrl} target="_blank" rel="noreferrer">View on QMSScan <ExternalLink size={14} /></a>
          </div>
          <div className="recap-grid">
            <article className="recap-stat"><Activity size={18}/><span>Total transactions</span><strong>{stats.totalTransactions.toLocaleString()}</strong></article>
            <article className="recap-stat"><SendIcon size={18}/><span>Transactions sent</span><strong>{stats.sentTransactions.toLocaleString()}</strong></article>
            <article className="recap-stat"><ArrowDownLeft size={18}/><span>Transactions received</span><strong>{stats.receivedTransactions.toLocaleString()}</strong></article>
            <article className="recap-stat"><CalendarDays size={18}/><span>Active days</span><strong>{stats.activeDays.toLocaleString()}</strong></article>
            <article className="recap-stat"><span>QMS</span><span>Native value sent</span><strong>{stats.qmsSent}</strong></article>
            <article className="recap-stat"><CalendarDays size={18}/><span>Active months</span><strong>{stats.activeMonths.toLocaleString()}</strong></article>
          </div>
          <div className="recap-dates">
            <div><span>FIRST ACTIVITY</span><strong>{stats.firstActivity ? new Date(stats.firstActivity).toLocaleString() : "No activity found"}</strong></div>
            <div><span>LATEST ACTIVITY</span><strong>{stats.latestActivity ? new Date(stats.latestActivity).toLocaleString() : "No activity found"}</strong></div>
          </div>
          <p className="recap-source">Source: QMSScan indexed transaction records · QMS Testnet · 1 Jan–31 Dec 2026. Failed transactions may be included in the transaction count; QMS sent totals are based on outgoing native-value fields.</p>
        </section>
      )}
      <footer><span>YEAR ON QMS · 2026</span><span>Built for the QMS community</span></footer>
    </main>
  );
}

export default App;
