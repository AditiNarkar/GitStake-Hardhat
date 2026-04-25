import type { BountySummary, WalletSession } from "../../types/blockchain";
import { shortAddress } from "../../lib/blockchain/format";

interface BountyBoardProps {
  session: WalletSession | null;
  busy: boolean;
  bounties: BountySummary[];
  onRefresh: () => void;
  onInspect: (repoId: string, issueId: string) => void;
}

export function BountyBoard({
  session,
  busy,
  bounties,
  onRefresh,
  onInspect,
}: BountyBoardProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Bounty board</p>
          <h2>Review every bounty currently stored in the staking contract</h2>
          <p className="panel__subcopy">
            Use this board as your operational queue for inspection, payout
            review, and dispute follow-up.
          </p>
        </div>
        <button
          className="button button--ghost"
          onClick={onRefresh}
          disabled={busy || !session}
        >
          Refresh Board
        </button>
      </div>

      {!session ? (
        <div className="empty-state">
          Connect your wallet to load the on-chain bounty list.
        </div>
      ) : null}

      {session && bounties.length === 0 ? (
        <div className="empty-state">
          No bounties have been created in this contract yet.
        </div>
      ) : null}

      {session && bounties.length > 0 ? (
        <div className="bounty-list">
          {bounties.map((bounty) => (
            <article
              key={`${bounty.repoId}-${bounty.issueId}`}
              className="bounty-card"
            >
              <div className="bounty-card__top">
                <div>
                  <p className="eyebrow">Repo #{bounty.repoId}</p>
                  <h3>Issue #{bounty.issueId}</h3>
                </div>
                <span
                  className={`status-chip ${bounty.solved ? "status-chip--solved" : "status-chip--open"}`}
                >
                  {bounty.solved ? "Solved" : "Open"}
                </span>
              </div>

              <div className="bounty-card__stats">
                <div className="bounty-card__stat">
                  <span className="label">Prize</span>
                  <strong>{bounty.prize} GST</strong>
                </div>
                <div className="bounty-card__stat">
                  <span className="label">Total stake</span>
                  <strong>{bounty.totalStake} GST</strong>
                </div>
                <div className="bounty-card__stat">
                  <span className="label">Stake count</span>
                  <strong>{bounty.stakeCount}</strong>
                </div>
                <div className="bounty-card__stat">
                  <span className="label">Winner</span>
                  <strong>{shortAddress(bounty.winner)}</strong>
                </div>
              </div>

              <div className="bounty-card__footer">
                <div className="bounty-card__meta">
                  <span className="label">Creator</span>
                  <strong>{shortAddress(bounty.creator)}</strong>
                </div>
                <button
                  className="button button--secondary"
                  onClick={() => onInspect(bounty.repoId, bounty.issueId)}
                  disabled={busy}
                >
                  Inspect in Detail
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
