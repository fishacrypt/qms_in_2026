import { useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function App() {
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");

  function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ADDRESS_PATTERN.test(address.trim())) {
      setMessage("Enter a valid 42-character wallet address.");
      return;
    }
    setMessage("Wallet address format verified. QMS Testnet history lookup is the next integration step.");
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
            <input id="wallet-address" value={address} onChange={(event) => { setAddress(event.target.value); setMessage(""); }} placeholder="0x..." autoComplete="off" spellCheck={false} />
            <button type="submit" aria-label="Continue"><ArrowUpRight size={21} /></button>
          </div>
          <div className="privacy-note"><ShieldCheck size={14} /> Public address only. No wallet connection or signing.</div>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
      </section>
      <footer><span>YEAR ON QMS · 2026</span><span>Built for the QMS community</span></footer>
    </main>
  );
}

export default App;
