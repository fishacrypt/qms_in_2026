import { useState } from "react";
import { ArrowUpRight, ChevronRight, Copy, Github, ShieldCheck, Sparkles } from "lucide-react";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function App() {
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");

  function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = address.trim();
    if (!ADDRESS_PATTERN.test(value)) {
      setMessage("Enter a valid 42-character EVM wallet address.");
      return;
    }
    setMessage("Address format verified. Historical QMS Testnet analytics will be connected in the next build stage.");
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText("https://rpc.testnet.qms.finance");
      setMessage("QMS Testnet RPC endpoint copied.");
    } catch {
      setMessage("QMS Testnet RPC: https://rpc.testnet.qms.finance");
    }
  }

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="Year on QMS home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">QMS<span>.</span></span>
        </a>
        <div className="topbar-right">
          <span className="network-pill"><i /> QMS TESTNET</span>
          <a className="github-link" href="https://github.com/fishacrypt/qms_in_2026" target="_blank" rel="noreferrer" aria-label="GitHub repository"><Github size={18} /></a>
        </div>
      </header>

      <section className="hero">
        <div className="network-art" aria-hidden="true">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="orbit orbit-c" />
          <div className="network-core"><span>Q</span></div>
          {Array.from({ length: 18 }, (_, i) => <i key={i} className={`node node-${i + 1}`} />)}
        </div>
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> THE 2026 RECAP</div>
          <h1>Your year.<br /><span>Your chain.</span><br />Your story.</h1>
          <p className="hero-description">Every block holds a moment. Take a look back at the moves you made on QMS Testnet in 2026.</p>
          <form className="lookup-form" onSubmit={submitAddress}>
            <label htmlFor="wallet-address">YOUR QMS TESTNET WALLET</label>
            <div className="input-wrap">
              <input id="wallet-address" value={address} onChange={(event) => { setAddress(event.target.value); setMessage(""); }} placeholder="Paste your wallet address" autoComplete="off" spellCheck={false} />
              <button type="submit" aria-label="Continue"><ArrowUpRight size={21} /></button>
            </div>
            <div className="form-foot"><span><ShieldCheck size={13} /> Public address only. No wallet connection.</span><span>Read-only</span></div>
            {message && <p className="form-message" role="status">{message}</p>}
          </form>
          <div className="year-note"><span className="year-line" /> JAN 01 — DEC 31, 2026 <span className="year-line" /></div>
        </div>
      </section>

      <section className="intro-strip">
        <div className="strip-item"><strong>01</strong><span>Look back at your activity</span></div>
        <ChevronRight className="strip-chevron" size={17} />
        <div className="strip-item"><strong>02</strong><span>Discover your milestones</span></div>
        <ChevronRight className="strip-chevron" size={17} />
        <div className="strip-item"><strong>03</strong><span>Share your QMS story</span></div>
      </section>

      <footer className="footer">
        <div><span className="footer-brand">YEAR ON QMS</span><span className="footer-muted">Your year. Your chain. Your story.</span></div>
        <button className="rpc-button" onClick={copyAddress}><Copy size={13} /> QMS TESTNET RPC</button>
        <span className="footer-muted">Built for the QMS community · 2026</span>
      </footer>
    </main>
  );
}

export default App;
