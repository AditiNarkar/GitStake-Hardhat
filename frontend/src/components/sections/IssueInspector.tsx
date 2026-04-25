import type {
  IssueLookup,
  IssueSnapshot,
  WalletSession,
} from "../../types/blockchain";
import { shortAddress } from "../../lib/blockchain/format";
import { FormField } from "../common/FormField";
import { StatCard } from "../common/StatCard";

interface IssueInspectorProps {
  session: WalletSession | null;
  busy: boolean;
  issueLookup: IssueLookup;
  issue: IssueSnapshot;
  onIssueLookupChange: (values: IssueLookup) => void;
  onRefresh: () => void;
}

export function IssueInspector({
  session,
  busy,
  issueLookup,
  issue,
  onIssueLookupChange,
  onRefresh,
}: IssueInspectorProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Issue inspector</p>
          <h2>Inspect a single bounty directly from contract state</h2>
          <p className="panel__subcopy">
            Pull repo and issue details on demand when you need to validate a
            specific funding or resolution flow.
          </p>
        </div>
      </div>

      <div className="lookup-row">
        <FormField
          label="Repo ID"
          value={issueLookup.repoId}
          onChange={(event) =>
            onIssueLookupChange({ ...issueLookup, repoId: event.target.value })
          }
        />
        <FormField
          label="Issue ID"
          value={issueLookup.issueId}
          onChange={(event) =>
            onIssueLookupChange({ ...issueLookup, issueId: event.target.value })
          }
        />
        <button
          className="button button--ghost"
          onClick={onRefresh}
          disabled={busy || !session}
        >
          Load Issue
        </button>
      </div>

      <div className="issue-grid">
        <StatCard label="Creator" value={shortAddress(issue.creator)} />
        <StatCard label="Prize" value={`${issue.prize} GST`} />
        <StatCard label="Solved" value={issue.solved ? "Yes" : "No"} />
        <StatCard label="Winner" value={shortAddress(issue.winner)} />
        <StatCard label="Total stake" value={`${issue.totalStake} GST`} />
        <StatCard label="Stake count" value={issue.stakeCount} />
      </div>
    </section>
  );
}
