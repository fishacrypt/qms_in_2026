import { useState } from "react";
import { ArrowUpRight, ShieldCheck, ExternalLink, Activity, CalendarDays, ArrowDownLeft, ArrowUpRight as SendIcon } from "lucide-react";
import { getWalletYearStats, type WalletYearStats } from "./lib/qms";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function App() {
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<WalletYearStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [qubits, setQubits] = useState(false);
  const [pioneer, setPioneer] = useState(false);
  const [quanta, setQuanta] = useState("");
  const [rank, setRank] = useState("");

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
  const downloadVisualRecap = (share = false) => {
    if (!stats) return;
    const max = Math.max(1, ...stats.monthlyActivity.map((item) => item.count));
    const bars = stats.monthlyActivity.map((month, index) => {
      const height = month.count ? Math.max(5, month.count / max * 170) : 0;
      const x = 92 + index * 75;
      return `<rect x="${x}" y="${760 - height}" width="38" height="${height}" rx="8" fill="url(#bar)"/><text x="${x + 19}" y="790" text-anchor="middle" class="month">${monthNames[index]}</text>`;
    }).join("");
    const peakLabel = peakMonth && peakMonth.count ? monthNames[Number(peakMonth.month) - 1] : "—";
    const communityRole = [qubits ? "Qubits" : "", pioneer ? "Pioneer" : ""].filter(Boolean).join(" + ") || "—";
    const xmlSafe = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\x27/g, "&apos;");
    const communityLine = "ROLE: " + communityRole + "   ·   QUANTA: " + (quanta.trim() || "—") + "   ·   RANK: " + (rank.trim() || "—");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
      <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8055f5"/><stop offset="1" stop-color="#5f35d8"/></linearGradient><linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a78bfa"/><stop offset="1" stop-color="#7046df"/></linearGradient><style>
      .sans{font-family:Arial,sans-serif}.muted{fill:#d9ccff}.white{fill:#fff}.label{font-size:19px;font-weight:700;letter-spacing:4px}.big{font-size:82px;font-weight:700;letter-spacing:-4px}.value{font-size:48px;font-weight:700}.small{font-size:22px}.month{font:18px Arial;fill:#d9ccff}
      </style></defs>
      <rect width="1080" height="1350" fill="url(#bg)"/>
      <g opacity=".18" stroke="#fff"><path d="M760 0V1350M850 0V1350M940 0V1350M1030 0V1350M700 150H1080M700 240H1080M700 330H1080M700 420H1080M700 510H1080M700 600H1080M700 690H1080M700 780H1080"/></g>
      <g class="sans"><text x="88" y="112" class="white" font-size="46" font-weight="700" letter-spacing="3">QMS</text><text x="88" y="182" class="label muted">2026 · QMS TESTNET</text>
      <text x="88" y="285" class="big white">Your Year</text><text x="88" y="375" class="big white">on QMS.</text>
      <text x="90" y="465" class="label muted">YOUR ACTIVITY STYLE</text><text x="90" y="520" class="white" font-size="42" font-weight="700">${activityStyle}</text><text x="90" y="560" class="small white">${xmlSafe(communityLine)}</text>
      <rect x="70" y="585" width="940" height="255" rx="22" fill="#fff" opacity=".12"/>
      <text x="100" y="635" class="label muted">MONTHLY ACTIVITY</text>${bars}
      <g><rect x="70" y="890" width="450" height="150" rx="20" fill="#fff" opacity=".13"/><rect x="545" y="890" width="465" height="150" rx="20" fill="#fff" opacity=".13"/>
      <text x="100" y="940" class="label muted">TRANSACTIONS</text><text x="100" y="1005" class="value white">${stats.totalTransactions.toLocaleString()}</text>
      <text x="575" y="940" class="label muted">QMS SENT</text><text x="575" y="1005" class="value white">${stats.qmsSent}</text></g>
      <g><text x="90" y="1110" class="label muted">ACTIVE DAYS</text><text x="90" y="1170" class="value white">${stats.activeDays}</text>
      <text x="390" y="1110" class="label muted">MOST ACTIVE</text><text x="390" y="1170" class="value white">${peakLabel}</text>
      <text x="700" y="1110" class="label muted">LONGEST STREAK</text><text x="700" y="1170" class="value white">${stats.longestActiveStreak} days</text></g>
      <path d="M88 1230H992" stroke="#fff" opacity=".3"/><text x="88" y="1285" class="small white" font-weight="700">YEAR ON QMS · 2026</text><text x="992" y="1285" class="small muted" text-anchor="end">qmswrap.vercel.app</text></g>
    </svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const context = canvas.getContext("2d");
      if (!context) { URL.revokeObjectURL(url); setMessage("Unable to create your recap image."); return; }
      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((png) => {
        if (!png) { setMessage("Unable to export your recap image."); return; }
        const file = new File([png], "my-2026-year-on-qms.png", { type: "image/png" });
        if (share && typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
          void navigator.share({
            files: [file],
            title: "My 2026 Year on QMS",
            text: "My 2026 QMS Testnet recap"
          }).then(() => {
            setMessage("Your visual recap was shared.");
          }).catch((error: unknown) => {
            if (error instanceof Error && error.name === "AbortError") return;
            const downloadUrl = URL.createObjectURL(png);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = "my-2026-year-on-qms.png";
            link.click();
            URL.revokeObjectURL(downloadUrl);
            setMessage("Direct sharing isn't available here. Your visual recap was downloaded instead.");
          });
          return;
        }
        const downloadUrl = URL.createObjectURL(png);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "my-2026-year-on-qms.png";
        link.click();
        URL.revokeObjectURL(downloadUrl);
        setMessage(share ? "Direct sharing isn't supported on this browser. Your visual recap was downloaded instead." : "Your visual recap is ready to share.");
      }, "image/png");
    };
    image.onerror = () => { URL.revokeObjectURL(url); setMessage("Unable to create your recap image. Please try again."); };
    image.src = url;
  };
  const shareRecap = () => {
    if (!stats) return;
    const summary = ["MY 2026 YEAR ON QMS", `${stats.totalTransactions.toLocaleString()} transactions · ${stats.activeDays} active days · ${stats.activeMonths} active months`, `${stats.sentTransactions} sent · ${stats.receivedTransactions} received`, `${stats.qmsSent} QMS sent`, `Role: ${[qubits ? "Qubits" : "", pioneer ? "Pioneer" : ""].filter(Boolean).join(", ") || "Not provided"}`, quanta.trim() ? `Quanta: ${quanta.trim()}` : "", rank.trim() ? `Rank: ${rank.trim()}` : "", peakMonth && peakMonth.count > 0 ? `Most active month: ${monthNames[Number(peakMonth.month) - 1]} (${peakMonth.count} transactions)` : "", "Explore your year: https://qmswrap.vercel.app/"].filter(Boolean).join("\n");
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
          <div className="community-input-row" aria-label="Optional QMS community details">
            <span className="community-role-label">Role:</span>
            <label className="role-check"><input type="checkbox" checked={qubits} onChange={(event) => setQubits(event.target.checked)} /> Qubits</label>
            <label className="role-check"><input type="checkbox" checked={pioneer} onChange={(event) => setPioneer(event.target.checked)} /> Pioneer</label>
            <label className="community-field"><span>Quanta:</span><input value={quanta} onChange={(event) => setQuanta(event.target.value)} placeholder="Amount" inputMode="decimal" aria-label="Quanta amount" /></label>
            <label className="community-field"><span>Rank:</span><input value={rank} onChange={(event) => setRank(event.target.value)} placeholder="No." inputMode="numeric" aria-label="Rank number" /></label>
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
          <div className="share-row"><button type="button" onClick={shareRecap}>Copy recap summary <ExternalLink size={14}/></button><button type="button" className="download-recap" onClick={() => downloadVisualRecap(false)}>Download visual recap <ArrowUpRight size={14}/></button><button type="button" className="native-share" onClick={() => downloadVisualRecap(true)}>Share visual recap <ArrowUpRight size={14}/></button></div>
        </section>
      )}
      <footer><span>YEAR ON QMS · 2026</span><span>Built for the QMS community</span></footer>
    </main>
  );
}

export default App;
