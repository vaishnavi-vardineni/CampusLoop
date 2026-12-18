// Turns an Axios error into a message a student can understand.
export function getErrorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (err?.request && !err.response) return 'Cannot reach the server. Check that the backend is running.';
  return err?.message || 'Something went wrong. Please try again.';
}

// Field-level errors sent by the API: { fieldName: "message" }
export function getFieldErrors(err) {
  return err?.response?.data?.errors || {};
}
