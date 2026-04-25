import type {
  CreateIssueFormValues,
  SolveFormValues,
  StakeFormValues,
  WalletSession,
} from "../../types/blockchain";
import { ActionCard } from "../common/ActionCard";
import { FormField } from "../common/FormField";
import { IssueFields } from "../forms/IssueFields";

interface IssueActionsProps {
  session: WalletSession | null;
  busy: boolean;
  createForm: CreateIssueFormValues;
  stakeForm: StakeFormValues;
  solveForm: SolveFormValues;
  onCreateFormChange: (values: CreateIssueFormValues) => void;
  onStakeFormChange: (values: StakeFormValues) => void;
  onSolveFormChange: (values: SolveFormValues) => void;
  onCreateIssue: () => void;
  onStake: () => void;
  onSolve: () => void;
}

export function IssueActions({
  session,
  busy,
  createForm,
  stakeForm,
  solveForm,
  onCreateFormChange,
  onStakeFormChange,
  onSolveFormChange,
  onCreateIssue,
  onStake,
  onSolve,
}: IssueActionsProps) {
  return (
    <section className="grid grid--three">
      <ActionCard
        title="3. Create issue bounty"
        description="Fund a repo issue with GST from the connected wallet."
      >
        <IssueFields
          values={createForm}
          onChange={onCreateFormChange}
          amountKey="prize"
          amountLabel="Prize"
        />
        <button
          className="button button--primary"
          onClick={onCreateIssue}
          disabled={busy || !session}
        >
          Create Issue
        </button>
      </ActionCard>

      <ActionCard
        title="4. Stake on PR"
        description="Back a pull request with GST once the issue is open."
      >
        <IssueFields
          values={stakeForm}
          onChange={onStakeFormChange}
          amountKey="amount"
          amountLabel="Stake amount"
        />
        <FormField
          label="PR ID"
          value={stakeForm.prId}
          onChange={(event) =>
            onStakeFormChange({ ...stakeForm, prId: event.target.value })
          }
          placeholder="101"
        />
        <button
          className="button button--primary"
          onClick={onStake}
          disabled={busy || !session}
        >
          Stake
        </button>
      </ActionCard>

      <ActionCard
        title="5. Resolve issue"
        description="The issue creator picks the winning stake index after reviewing PRs."
      >
        <FormField
          label="Repo ID"
          value={solveForm.repoId}
          onChange={(event) =>
            onSolveFormChange({ ...solveForm, repoId: event.target.value })
          }
        />
        <FormField
          label="Issue ID"
          value={solveForm.issueId}
          onChange={(event) =>
            onSolveFormChange({ ...solveForm, issueId: event.target.value })
          }
        />
        <FormField
          label="Winning stake index"
          value={solveForm.winningIndex}
          onChange={(event) =>
            onSolveFormChange({
              ...solveForm,
              winningIndex: event.target.value,
            })
          }
        />
        <button
          className="button button--secondary"
          onClick={onSolve}
          disabled={busy || !session}
        >
          Mark Solved
        </button>
      </ActionCard>
    </section>
  );
}
