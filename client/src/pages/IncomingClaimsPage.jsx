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
import { decideClaim, incomingClaims } from '../services/claimService.js';
import { getErrorMessage } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';

const TABS = ['Pending', 'Approved', 'Rejected', ''];

export default function IncomingClaimsPage() {
  const [status, setStatus] = useState('Pending');
  const { data, loading, error, reload } = useApi(() => incomingClaims(status), [status]);
  const toast = useToast();
  const [pending, setPending] = useState(null); // { claim, decision }
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const close = () => { setPending(null); setNote(''); };

  const confirm = async () => {
    setBusy(true);
    try {
      await decideClaim(pending.claim._id, pending.decision, note);
      toast.success(pending.decision === 'approve' ? 'Claim approved. The item is now marked as returned.' : 'Claim rejected.');
      close();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      close();
      reload();
    } finally {
      setBusy(false);
    }
  };

  const approving = pending?.decision === 'approve';

  return (
    <>
      <PageHeader title="Incoming claims" subtitle="People who say a found item you posted belongs to them." />
      <div className="tabs" role="tablist" aria-label="Filter claims by status">
        {TABS.map((t) => (
          <button key={t || 'all'} type="button" role="tab" aria-selected={status === t}
            className={status === t ? 'active' : ''} onClick={() => setStatus(t)}>{t || 'All'}</button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState title={status ? `No ${status.toLowerCase()} claims` : 'No claims yet'}
          message="When someone claims one of your found items, it will appear here for your review." />
      )}
      {data && data.length > 0 && (
        <ul className="claim-list">
          {data.map((c) => (
            <li key={c._id} className="card claim-card">
              <div className="claim-head">
                <h3>{c.item ? <Link to={`/items/${c.item._id}`}>{c.item.name}</Link> : 'Item no longer available'}</h3>
                <ClaimStatus status={c.status} />
              </div>
              <p className="muted small">
                From {c.claimant?.name}{c.claimant?.department ? `, ${c.claimant.department}` : ''} · {formatDate(c.createdAt)}
              </p>
              <p className="claim-message">{c.message}</p>
              {c.decisionNote && <p className="small"><strong>Your note:</strong> {c.decisionNote}</p>}
              {c.status === 'Approved' && c.claimant?.email && (
                <p className="alert alert-success">Approved. Contact {c.claimant.name} at {c.claimant.email} to hand over the item.</p>
              )}
              {c.status === 'Pending' && (
                <div className="claim-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setPending({ claim: c, decision: 'approve' })}>Approve</button>
                  <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => setPending({ claim: c, decision: 'reject' })}>Reject</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog open={Boolean(pending)} danger={!approving} busy={busy}
        title={approving ? 'Approve this claim?' : 'Reject this claim?'}
        message={approving
          ? 'The item will be marked as returned and every other pending claim for it will be rejected.'
          : 'The claimant will see that their claim was rejected.'}
        confirmLabel={approving ? 'Approve claim' : 'Reject claim'} onConfirm={confirm} onCancel={close}>
        <div className="field">
          <label htmlFor="decision-note">Note for the claimant (optional)</label>
          <textarea id="decision-note" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </ConfirmDialog>
    </>
  );
}
