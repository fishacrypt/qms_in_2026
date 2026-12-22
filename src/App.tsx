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

  const peakMonth = stats?.monthlyActivity.reduce((best, month) => month.count > best.count ? month : best, stats.monthlyActivity[0]);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const activityStyle = stats ? stats.totalTransactions === 0 ? "Quiet observer" : stats.sentTransactions > stats.receivedTransactions * 1.5 ? "The initiator" : stats.receivedTransactions > stats.sentTransactions * 1.5 ? "The connector" : "The balanced builder" : "";
  const shareRecap = () => {
    if (!stats) return;
    const summary = ["MY 2026 YEAR ON QMS", `${stats.totalTransactions.toLocaleString()} transactions · ${stats.activeDays} active days · ${stats.activeMonths} active months`, `${stats.sentTransactions} sent · ${stats.receivedTransactions} received`, `${stats.qmsSent} QMS sent`, peakMonth && peakMonth.count > 0 ? `Most active month: ${monthNames[Number(peakMonth.month) - 1]} (${peakMonth.count} transactions)` : "", "Explore your year: https://qmswrap.vercel.app/"].filter(Boolean).join("\n");
    void navigator.clipboard?.writeText(summary);
    setMessage("Your recap summary has been copied.");
  };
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
          <div className="activity-panel">
            <div className="panel-heading"><div><span className="section-label">MONTH BY MONTH</span><h3>Your activity rhythm</h3></div><span className="chart-legend"><i /> Transactions</span></div>
            <div className="monthly-chart" role="img" aria-label="Monthly transaction counts for 2026">
              {stats.monthlyActivity.map((month) => {
                const max = Math.max(1, ...stats.monthlyActivity.map((item) => item.count));
                return <div className="month-column" key={month.month} title={`${monthNames[Number(month.month) - 1]}: ${month.count} transactions`}>
                  <strong>{month.count || ""}</strong><div className="month-track"><i style={{ height: `${month.count ? Math.max(4, month.count / max * 100) : 0}%` }} /></div><span>{monthNames[Number(month.month) - 1]}</span>
                </div>;
              })}
            </div>
          </div>
          <div className="highlights-grid">
            <article className="highlight-card"><span className="section-label">YOUR ACTIVITY STYLE</span><strong>{activityStyle}</strong><p>{stats.sentTransactions} sent and {stats.receivedTransactions} received transactions.</p></article>
            <article className="highlight-card"><span className="section-label">MOST ACTIVE MONTH</span><strong>{peakMonth && peakMonth.count ? monthNames[Number(peakMonth.month) - 1] : "—"}</strong><p>{peakMonth?.count ? `${peakMonth.count.toLocaleString()} transactions recorded.` : "No activity recorded this year."}</p></article>
            <article className="highlight-card"><span className="section-label">LONGEST ACTIVE STREAK</span><strong>{stats.longestActiveStreak} {stats.longestActiveStreak === 1 ? "day" : "days"}</strong><p>Consecutive calendar days with on-chain activity.</p></article>
            <article className="highlight-card"><span className="section-label">LARGEST OUTGOING TRANSFER</span><strong>{stats.largestOutgoing ? `${stats.largestOutgoing.qms} QMS` : "—"}</strong>{stats.largestOutgoing ? <a href={`https://testnet.qmsscan.io/tx/${stats.largestOutgoing.hash}`} target="_blank" rel="noreferrer">View transaction <ExternalLink size={13}/></a> : <p>No outgoing native QMS transfer recorded.</p>}</article>
          </div>
          <div className="recap-dates">
            <div><span>FIRST ACTIVITY</span><strong>{stats.firstActivity ? new Date(stats.firstActivity).toLocaleString() : "No activity found"}</strong></div>
            <div><span>LATEST ACTIVITY</span><strong>{stats.latestActivity ? new Date(stats.latestActivity).toLocaleString() : "No activity found"}</strong></div>
          </div>
          <div className="share-row"><button type="button" onClick={shareRecap}>Copy recap summary <ExternalLink size={14}/></button></div>
        </section>
      )}
      <footer><span>YEAR ON QMS · 2026</span><span>Built for the QMS community</span></footer>
    </main>
  );
}

export default App;
