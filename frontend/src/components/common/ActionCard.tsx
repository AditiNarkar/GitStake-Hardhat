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
      <div className="h-fit">{description}</div>
      <div className="action-card__body">{children}</div>
    </section>
  );
}
