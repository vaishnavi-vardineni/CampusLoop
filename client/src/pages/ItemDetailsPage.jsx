import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FormField from '../components/FormField.jsx';
import Icon from '../components/Icon.jsx';
import { StatusBadge, TypeBadge } from '../components/Badges.jsx';
import useApi from '../hooks/useApi.js';
import useToast from '../hooks/useToast.js';
import { deleteItem, getItem, setItemStatus } from '../services/itemService.js';
import { submitClaim } from '../services/claimService.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';
import { validateClaimForm } from '../utils/validators.js';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => getItem(id), [id]);

  const [dialog, setDialog] = useState(null); // 'delete' | 'recover' | null
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [claimErrors, setClaimErrors] = useState({});

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { item, isOwner, pendingClaims, viewerClaim } = data;
  const isOpen = item.status === 'Open';

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteItem(item._id);
      toast.success('Item deleted.');
      navigate(item.type === 'lost' ? '/lost' : '/found', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy(false);
      setDialog(null);
    }
  };

  const confirmRecovered = async () => {
    setBusy(true);
    try {
      await setItemStatus(item._id, 'Returned');
      toast.success('Marked as recovered. Glad you got it back!');
      setDialog(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };

  const sendClaim = async (e) => {
    e.preventDefault();
    const found = validateClaimForm({ message });
    setClaimErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await submitClaim(item._id, message);
      toast.success('Claim sent. The finder will review it.');
      setMessage('');
      reload();
    } catch (err) {
      setClaimErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const showClaimForm = !isOwner && item.type === 'found' && isOpen && viewerClaim?.status !== 'Pending';

  return (
    <>
      <PageHeader title={item.name}
        subtitle={<span className="badge-row"><TypeBadge type={item.type} /><StatusBadge status={item.status} /></span>}
        actions={isOwner && isOpen && (
          <>
            <Link className="btn btn-ghost" to={`/items/${item._id}/edit`}>Edit</Link>
            {item.type === 'lost' && <button type="button" className="btn btn-ghost" onClick={() => setDialog('recover')}>Mark as recovered</button>}
            <button type="button" className="btn btn-danger-ghost" onClick={() => setDialog('delete')}>Delete</button>
          </>
        )} />

      <div className="two-col two-col-wide">
        <section className="card">
          <h2>Details</h2>
          <p className="detail-desc">{item.description}</p>
          <dl className="detail-grid">
            <div><dt>Category</dt><dd>{item.category}</dd></div>
            <div><dt><Icon name="pin" size={14} /> {item.type === 'lost' ? 'Lost at' : 'Found at'}</dt><dd>{item.location}</dd></div>
            <div><dt><Icon name="calendar" size={14} /> {item.type === 'lost' ? 'Date lost' : 'Date found'}</dt><dd>{formatDate(item.date)}</dd></div>
            <div><dt>Reported by</dt><dd>{item.reportedBy?.name}{item.reportedBy?.department ? `, ${item.reportedBy.department}` : ''}</dd></div>
            <div><dt>Posted</dt><dd>{formatDate(item.createdAt)}</dd></div>
          </dl>
          {isOwner && isOpen && item.type === 'found' && (
            <p className="alert alert-info">Tip: ask claimants for details you did not publish, such as marks, contents or a lock-screen photo.</p>
          )}
        </section>

        <section className="card">
          <h2>{item.type === 'found' ? 'Is this yours?' : 'Found this item?'}</h2>

          {!isOpen && <p className="alert alert-success">This item has been returned to its owner.</p>}

          {isOwner && item.type === 'found' && isOpen && (
            <>
              <p>{pendingClaims > 0 ? `${pendingClaims} claim${pendingClaims > 1 ? 's are' : ' is'} waiting for your decision.` : 'No claims yet. You will see them here when someone sends one.'}</p>
              <Link className="btn btn-primary" to="/claims/incoming">Review incoming claims</Link>
            </>
          )}

          {isOwner && item.type === 'lost' && isOpen && <p>This is your lost-item report. Once you get it back, mark it as recovered.</p>}

          {!isOwner && item.type === 'lost' && isOpen && (
            <>
              <p>If you found this item, post a found report so the owner can reach you.</p>
              <Link className="btn btn-primary" to="/report?type=found">Report a found item</Link>
            </>
          )}

          {!isOwner && item.type === 'found' && viewerClaim?.status === 'Pending' && (
            <p className="alert alert-info">Your claim is pending. You can follow it in <Link to="/claims/mine">My claims</Link>.</p>
          )}
          {!isOwner && item.type === 'found' && viewerClaim?.status === 'Approved' && (
            <p className="alert alert-success">Your claim was approved. Open <Link to="/claims/mine">My claims</Link> for contact details.</p>
          )}

          {showClaimForm && (
            <form onSubmit={sendClaim} noValidate>
              {viewerClaim?.status === 'Rejected' && <p className="alert alert-info">Your earlier claim was rejected. You can send a new one with more detail.</p>}
              <FormField as="textarea" label="Prove it is yours" name="message" rows={5} value={message} maxLength={1000}
                onChange={(e) => { setMessage(e.target.value); setClaimErrors({}); }}
                error={claimErrors.message} hint="Describe marks, contents, or anything only the owner would know." />
              <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send claim'}</button>
            </form>
          )}
        </section>
      </div>

      <ConfirmDialog open={dialog === 'delete'} danger busy={busy} title="Delete this item?"
        message="This permanently removes the item and any claims sent for it. This cannot be undone."
        confirmLabel="Delete item" onConfirm={confirmDelete} onCancel={() => setDialog(null)} />
      <ConfirmDialog open={dialog === 'recover'} busy={busy} title="Mark as recovered?"
        message="The item will be shown as Returned and can no longer be edited."
        confirmLabel="Mark as recovered" onConfirm={confirmRecovered} onCancel={() => setDialog(null)} />
    </>
  );
}
