import { useState } from 'react';
import FormField from './FormField.jsx';
import { CATEGORIES, LOCATION_SUGGESTIONS } from '../utils/constants.js';
import { todayInput } from '../utils/format.js';
import { validateItemForm } from '../utils/validators.js';

// Shared by "Report item" and "Edit item". `serverErrors` are field errors returned by the API.
export default function ItemForm({ type, initial, submitting, serverErrors = {}, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const shown = { ...serverErrors, ...errors };
  const dateLabel = type === 'lost' ? 'Date lost' : 'Date found';
  const placeLabel = type === 'lost' ? 'Where did you lose it?' : 'Where did you find it?';

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateItemForm(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit({ ...values, type });
  };

  return (
    <form className="card form-card" onSubmit={submit} noValidate>
      <FormField label="Item name" name="name" value={values.name} onChange={change} error={shown.name} maxLength={100} placeholder="e.g. Navy blue wallet" />
      <FormField as="textarea" label="Description" name="description" rows={4} value={values.description} onChange={change}
        error={shown.description} maxLength={1000}
        hint={type === 'found' ? 'Describe it, but keep one detail private so you can verify the real owner.' : 'Colour, brand, marks, what was inside.'} />
      <div className="form-row">
        <FormField as="select" label="Category" name="category" value={values.category} onChange={change} error={shown.category}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </FormField>
        <FormField label={dateLabel} name="date" type="date" max={todayInput()} value={values.date} onChange={change} error={shown.date} />
      </div>
      <FormField label={placeLabel} name="location" list="location-options" value={values.location} onChange={change}
        error={shown.location} maxLength={100} placeholder="e.g. Library, 2nd floor" />
      <datalist id="location-options">
        {LOCATION_SUGGESTIONS.map((l) => <option key={l} value={l} />)}
      </datalist>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
