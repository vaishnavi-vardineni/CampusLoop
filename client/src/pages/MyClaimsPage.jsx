import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ClaimStatus from '../components/ClaimStatus.jsx';
import useApi from '../hooks/useApi.js';
import useToast from '../hooks/useToast.js';
import { myClaims, withdrawClaim } from '../services/claimService.js';
import { getErrorMessage } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';

export default function MyClaimsPage() {
  const { data, loading, error, reload } = useApi(myClaims);
  const toast = useToast();
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmWithdraw = async () => {
    setBusy(true);
    try {
      await withdrawClaim(target._id);
      toast.success('Claim withdrawn.');
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="My claims" subtitle="Claims you sent for found items." />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState title="You have not claimed anything yet" message="Browse found items and send a claim when you recognise something of yours.">
          <Link className="btn btn-primary" to="/found">Browse found items</Link>
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <ul className="claim-list">
          {data.map((c) => (
            <li key={c._id} className="card claim-card">
              <div className="claim-head">
                <h3>{c.item ? <Link to={`/items/${c.item._id}`}>{c.item.name}</Link> : 'Item no longer available'}</h3>
                <ClaimStatus status={c.status} />
              </div>
              <p className="muted small">Sent {formatDate(c.createdAt)}{c.item ? ` · ${c.item.location}` : ''}</p>
              <p className="claim-message">{c.message}</p>
              {c.decisionNote && <p className="small"><strong>Note from finder:</strong> {c.decisionNote}</p>}
              {c.status === 'Approved' && c.owner && (
                <p className="alert alert-success">Approved. Contact {c.owner.name}{c.owner.email ? ` at ${c.owner.email}` : ''} to collect your item.</p>
              )}
              {c.status === 'Pending' && (
                <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => setTarget(c)}>Withdraw claim</button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={Boolean(target)} danger busy={busy} title="Withdraw this claim?"
        message="The finder will no longer see it. You can send a new claim later if the item is still available."
        confirmLabel="Withdraw claim" onConfirm={confirmWithdraw} onCancel={() => setTarget(null)} />
    </>
  );
}
