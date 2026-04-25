import type { ReactNode } from "react";

interface ActionCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function ActionCard({
  title,
  description,
  children,
}: ActionCardProps) {
  return (
    <section className="action-card">
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="action-card__body">{children}</div>
    </section>
  );
}
