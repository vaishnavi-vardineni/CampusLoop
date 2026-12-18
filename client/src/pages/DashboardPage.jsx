import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useApi from '../hooks/useApi.js';
import useAuth from '../hooks/useAuth.js';
import { getDashboard } from '../services/dashboardService.js';
import { timeAgo } from '../utils/format.js';

const CARDS = [
  { key: 'totalItems', label: 'Total reported items', tone: 'navy' },
  { key: 'lostItems', label: 'Lost items', tone: 'amber' },
  { key: 'foundItems', label: 'Found items', tone: 'teal' },
  { key: 'pendingClaims', label: 'Pending claims', tone: 'violet' },
  { key: 'returnedItems', label: 'Returned items', tone: 'green' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(getDashboard);

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} subtitle="Here is what is happening on campus right now."
        actions={<Link className="btn btn-primary" to="/report">Report an item</Link>} />

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          <section className="stat-grid" aria-label="Campus statistics">
            {CARDS.map((c) => (
              <div key={c.key} className={`card stat stat-${c.tone}`}>
                <span className="stat-value">{data.stats[c.key]}</span>
                <span className="stat-label">{c.label}</span>
              </div>
            ))}
          </section>

          <div className="two-col">
            <section className="card">
              <h2>Recent activity</h2>
              {data.recentActivity.length === 0 ? (
                <EmptyState title="Nothing here yet" message="Reports and claims will show up as soon as someone posts them." />
              ) : (
                <ul className="activity">
                  {data.recentActivity.map((a) => (
                    <li key={a.id}>
                      <Link to={`/items/${a.itemId}`}>{a.message}</Link>
                      <span className="muted small">{timeAgo(a.at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card">
              <h2>Your activity</h2>
              <ul className="mine-list">
                <li><span>Items you reported</span><strong>{data.mine.myItems}</strong></li>
                <li><span>Claims waiting for your decision</span><strong>{data.mine.myIncomingPending}</strong></li>
                <li><span>Your claims awaiting a reply</span><strong>{data.mine.myOutgoingPending}</strong></li>
              </ul>
              <div className="stack-actions">
                <Link className="btn btn-ghost" to="/claims/incoming">Review incoming claims</Link>
                <Link className="btn btn-ghost" to="/claims/mine">See my claims</Link>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
