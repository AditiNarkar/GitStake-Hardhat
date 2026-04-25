import type { WalletSession } from "../../types/blockchain";
import { ActionCard } from "../common/ActionCard";

interface ClaimActionsProps {
  session: WalletSession | null;
  busy: boolean;
  onClaimReward: () => void;
  onClaimRefund: () => void;
}

export function ClaimActions({
  session,
  busy,
  onClaimReward,
  onClaimRefund,
}: ClaimActionsProps) {
  return (
    <section className="grid">
      <ActionCard
        title="Claim reward"
        description="Claim the winner payout once your PR has been selected."
      >
        <button
          className="button button--primary"
          onClick={onClaimReward}
          disabled={busy || !session}
        >
          Claim Reward
        </button>
      </ActionCard>

      <ActionCard
        title="Claim refund"
        description="Collect your 70% refund from a non-winning stake."
      >
        <button
          className="button button--secondary"
          onClick={onClaimRefund}
          disabled={busy || !session}
        >
          Claim Refund
        </button>
      </ActionCard>
    </section>
  );
}
