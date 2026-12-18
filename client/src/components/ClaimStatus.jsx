export default function ClaimStatus({ status }) {
  return <span className={`badge badge-claim-${status.toLowerCase()}`}>{status}</span>;
}
