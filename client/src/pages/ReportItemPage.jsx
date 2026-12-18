import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import ItemForm from '../components/ItemForm.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorState from '../components/ErrorState.jsx';
import useApi from '../hooks/useApi.js';
import useToast from '../hooks/useToast.js';
import { createItem, getItem, updateItem } from '../services/itemService.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { toInputDate, todayInput } from '../utils/format.js';

const BLANK = { name: '', description: '', category: '', location: '', date: '' };

// /report            -> create (type chosen with the toggle or ?type=lost|found)
// /items/:id/edit    -> edit an item you own
export default function ReportItemPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('type') === 'found' ? 'found' : 'lost');
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const toast = useToast();
  const navigate = useNavigate();

  const existing = useApi(() => (isEdit ? getItem(id) : Promise.resolve(null)), [id]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const saved = isEdit ? await updateItem(id, values) : await createItem(values);
      toast.success(isEdit ? 'Item updated.' : `Your ${values.type} item was reported.`);
      navigate(`/items/${saved._id}`);
    } catch (err) {
      setServerErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  if (isEdit && existing.loading) return <Spinner />;
  if (isEdit && existing.error) return <ErrorState message={existing.error} onRetry={existing.reload} />;

  const item = existing.data?.item;
  if (isEdit && !existing.data.isOwner) {
    return <ErrorState message="You can only edit items that you reported." />;
  }
  const initial = item
    ? { name: item.name, description: item.description, category: item.category, location: item.location, date: toInputDate(item.date) }
    : { ...BLANK, date: todayInput() };
  const activeType = isEdit ? item.type : type;

  return (
    <>
      <PageHeader title={isEdit ? 'Edit item' : 'Report an item'}
        subtitle={isEdit ? 'Update the details. The type cannot be changed.' : 'Share as much detail as you can. It helps the right person find it.'} />
      {!isEdit && (
        <div className="segmented" role="group" aria-label="Item type">
          <button type="button" className={type === 'lost' ? 'active' : ''} aria-pressed={type === 'lost'} onClick={() => setType('lost')}>I lost something</button>
          <button type="button" className={type === 'found' ? 'active' : ''} aria-pressed={type === 'found'} onClick={() => setType('found')}>I found something</button>
        </div>
      )}
      <ItemForm type={activeType} initial={initial} submitting={submitting} serverErrors={serverErrors}
        submitLabel={isEdit ? 'Save changes' : 'Submit report'} onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
    </>
  );
}
