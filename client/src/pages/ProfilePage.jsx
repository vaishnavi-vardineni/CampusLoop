import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FormField from '../components/FormField.jsx';
import ClaimStatus from '../components/ClaimStatus.jsx';
import { StatusBadge, TypeBadge } from '../components/Badges.jsx';
import useApi from '../hooks/useApi.js';
import useAuth from '../hooks/useAuth.js';
import useToast from '../hooks/useToast.js';
import { myItems } from '../services/itemService.js';
import { myClaims } from '../services/claimService.js';
import { updateProfile } from '../services/userService.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';
import { validateProfileForm } from '../utils/validators.js';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(async () => {
    const [items, claims] = await Promise.all([myItems(), myClaims()]);
    return { items, claims };
  });

  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ name: user.name, department: user.department || '', phone: user.phone || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const save = async (e) => {
    e.preventDefault();
    const found = validateProfileForm(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      setUser(await updateProfile(values));
      toast.success('Profile updated.');
      setEditing(false);
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="My profile" subtitle="Your details, reports and claims in one place." />

      <section className="card profile-card">
        <span className="avatar avatar-lg" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
        {!editing ? (
          <div className="profile-info">
            <h2>{user.name}</h2>
            <p className="muted">{user.email}</p>
            <p>{user.department || 'No department added'}{user.phone ? ` · ${user.phone}` : ''}</p>
            <p className="muted small">Member since {formatDate(user.createdAt)}</p>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>Edit profile</button>
          </div>
        ) : (
          <form className="profile-info" onSubmit={save} noValidate>
            <FormField label="Full name" name="name" value={values.name} onChange={change} error={errors.name} maxLength={60} />
            <FormField label="Department" name="department" value={values.department} onChange={change} error={errors.department} maxLength={80} />
            <FormField label="Phone (optional)" name="phone" value={values.phone} onChange={change} error={errors.phone} maxLength={20} />
            <p className="hint">Email cannot be changed.</p>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        )}
      </section>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="two-col">
          <section className="card">
            <h2>Items I reported ({data.items.length})</h2>
            {data.items.length === 0 ? (
              <EmptyState title="No reports yet"><Link className="btn btn-primary" to="/report">Report an item</Link></EmptyState>
            ) : (
              <ul className="compact-list">
                {data.items.map((i) => (
                  <li key={i._id}>
                    <Link to={`/items/${i._id}`}>{i.name}</Link>
                    <span className="badge-row"><TypeBadge type={i.type} /><StatusBadge status={i.status} /></span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card">
            <h2>Claims I submitted ({data.claims.length})</h2>
            {data.claims.length === 0 ? (
              <EmptyState title="No claims yet"><Link className="btn btn-ghost" to="/found">Browse found items</Link></EmptyState>
            ) : (
              <ul className="compact-list">
                {data.claims.map((c) => (
                  <li key={c._id}>
                    {c.item ? <Link to={`/items/${c.item._id}`}>{c.item.name}</Link> : <span>Item removed</span>}
                    <ClaimStatus status={c.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
