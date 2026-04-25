import type { MintFormValues, WalletSession } from "../../types/blockchain";
import { ActionCard } from "../common/ActionCard";
import { FormField } from "../common/FormField";

interface PrimaryActionsProps {
  session: WalletSession | null;
  busy: boolean;
  mintForm: MintFormValues;
  approveAmount: string;
  onMintFormChange: (values: MintFormValues) => void;
  onApproveAmountChange: (value: string) => void;
  onMint: () => void;
  onApprove: () => void;
}

export function PrimaryActions({
  session,
  busy,
  mintForm,
  approveAmount,
  onMintFormChange,
  onApproveAmountChange,
  onMint,
  onApprove,
}: PrimaryActionsProps) {
  return (
    <section className="grid">
      <ActionCard
        title="1. Mint GST"
        description="Use the deployer wallet on localhost to mint working tokens for a contributor address."
      >
        <FormField
          label="Recipient"
          value={mintForm.to}
          onChange={(event) =>
            onMintFormChange({ ...mintForm, to: event.target.value })
          }
          placeholder="0x..."
        />
        <FormField
          label="Amount"
          value={mintForm.amount}
          onChange={(event) =>
            onMintFormChange({ ...mintForm, amount: event.target.value })
          }
          placeholder="100"
        />
        <button
          className="button button--primary"
          onClick={onMint}
          disabled={busy || !session}
        >
          Mint
        </button>
      </ActionCard>

      <ActionCard
        title="2. Approve staking contract"
        description="Approve GST so the staking contract can pull bounty or stake amounts."
      >
        <FormField
          label="Approval amount"
          value={approveAmount}
          onChange={(event) => onApproveAmountChange(event.target.value)}
          placeholder="250"
        />
        <button
          className="button button--secondary"
          onClick={onApprove}
          disabled={busy || !session}
        >
          Approve
        </button>
      </ActionCard>
    </section>
  );
}
