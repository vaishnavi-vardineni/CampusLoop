import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell.jsx';
import FormField from '../components/FormField.jsx';
import useAuth from '../hooks/useAuth.js';
import useToast from '../hooks/useToast.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { validateRegisterForm } from '../utils/validators.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validateRegisterForm(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({ name: values.name, email: values.email, password: values.password });
      toast.success('Account created. Welcome to CampusLoop!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      <form onSubmit={submit} noValidate>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Full name" name="name" autoComplete="name" value={values.name} onChange={change} error={errors.name} />
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={change}
          error={errors.password} hint="At least 8 characters with a letter and a number." />
        <FormField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={change} error={errors.confirmPassword} />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
