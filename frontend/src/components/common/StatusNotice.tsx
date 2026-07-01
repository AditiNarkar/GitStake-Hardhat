import type { SectionStatus } from "../../hooks/useGitStake";

interface StatusNoticeProps {
  status?: SectionStatus;
}

export function StatusNotice({ status }: StatusNoticeProps) {
  if (!status) {
    return null;
  }

  return (
    <div className={`section-status section-status--${status.tone}`}>
      <span className="section-status__label">
        {status.tone === "error"
          ? "Error"
          : status.tone === "success"
            ? "Success"
            : "Info"}
      </span>
      <p>{status.message}</p>
    </div>
  );
}
