import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <div className="center-page">
      <EmptyState title="Page not found" message="The page you are looking for does not exist or has moved.">
        <Link className="btn btn-primary" to="/">Back to home</Link>
      </EmptyState>
    </div>
  );
}
