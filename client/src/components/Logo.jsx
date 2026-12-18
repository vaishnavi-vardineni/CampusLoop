import { Link } from 'react-router-dom';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo-light' : ''}`} aria-label="CampusLoop home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#2BC4B8' : '#0B2545'} />
        <path d="M16 7a9 9 0 1 0 9 9" fill="none" stroke={light ? '#0B2545' : '#2BC4B8'} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="24" cy="8" r="2.6" fill={light ? '#0B2545' : '#fff'} />
      </svg>
      <span>CampusLoop</span>
    </Link>
  );
}
