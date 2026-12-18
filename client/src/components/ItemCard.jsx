import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { StatusBadge, TypeBadge } from './Badges.jsx';
import { formatDate } from '../utils/format.js';

export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item._id}`} className="card item-card">
      <div className="item-card-top">
        <TypeBadge type={item.type} />
        <StatusBadge status={item.status} />
      </div>
      <h3>{item.name}</h3>
      <p className="item-desc">{item.description}</p>
      <dl className="meta-list">
        <div><dt><Icon name="found" size={14} /><span className="sr-only">Category</span></dt><dd>{item.category}</dd></div>
        <div><dt><Icon name="pin" size={14} /><span className="sr-only">Location</span></dt><dd>{item.location}</dd></div>
        <div><dt><Icon name="calendar" size={14} /><span className="sr-only">Date</span></dt><dd>{formatDate(item.date)}</dd></div>
      </dl>
      {item.reportedBy?.name && <p className="muted small">Reported by {item.reportedBy.name}</p>}
    </Link>
  );
}
