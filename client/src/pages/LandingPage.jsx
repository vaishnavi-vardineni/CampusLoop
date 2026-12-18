import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import useAuth from '../hooks/useAuth.js';

const STEPS = [
  { title: 'Report it', text: 'Lost something? Found something? Post the details in under a minute: what it is, where, and when.' },
  { title: 'Match and claim', text: 'Search the board by name, category or place. If you spot your belonging, send a claim with details only the owner would know.' },
  { title: 'Get it back', text: 'The finder reviews your claim. Once approved, you both see each other’s contact details and arrange the handover.' },
];

export default function LandingPage() {
  const { user } = useAuth();
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <nav className="landing-nav-actions">
          {user ? (
            <Link className="btn btn-primary" to="/dashboard">Open dashboard</Link>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Log in</Link>
              <Link className="btn btn-primary" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Lost it on campus? Someone probably picked it up.</h1>
          <p>
            CampusLoop is one shared place for ID cards, wallets, books and bottles. Report what you lost,
            list what you found, and hand things back to the right person.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to={user ? '/report' : '/register'}>Report an item</Link>
            <Link className="btn btn-ghost btn-lg" to={user ? '/found' : '/login'}>Browse found items</Link>
          </div>
        </div>

        <figure className="hero-card" aria-label="Example of how an item moves from found to returned">
          <figcaption>Example: one item’s journey</figcaption>
          <div className="mini-item">
            <strong>Navy blue wallet</strong>
            <span className="muted small">Found near the Library · Open</span>
          </div>
          <ol className="tracker">
            <li className="done"><Icon name="check" size={14} /> Reported as found</li>
            <li className="done"><Icon name="check" size={14} /> Claim sent with proof of ownership</li>
            <li className="current">Owner reviews the claim</li>
            <li>Returned</li>
          </ol>
        </figure>
      </section>

      <section className="how">
        <h2>How it works</h2>
        <ol className="how-list">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card">
              <span className="step-no">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="landing-foot">
        <Logo />
        <p className="muted small">CampusLoop: a smart campus lost and found system.</p>
      </footer>
    </div>
  );
}
