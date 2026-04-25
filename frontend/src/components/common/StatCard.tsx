interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <article className="stat">
      <span className="label">{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
