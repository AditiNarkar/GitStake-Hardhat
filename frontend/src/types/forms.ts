import type {
  AccountSnapshot,
  CreateIssueFormValues,
  IssueLookup,
  IssueSnapshot,
  MintFormValues,
  SolveFormValues,
  StakeFormValues,
} from "./blockchain";

export const emptyAccountSnapshot: AccountSnapshot = {
  tokenBalance: "0",
  pendingRewards: "0",
  pendingRefunds: "0",
  treasuryBalance: "0",
};

export const emptyIssueSnapshot: IssueSnapshot = {
  creator: "0x0000000000000000000000000000000000000000",
  prize: "0",
  solved: false,
  winner: "0x0000000000000000000000000000000000000000",
  totalStake: "0",
  stakeCount: "0",
};

export const defaultIssueLookup: IssueLookup = {
  repoId: "1",
  issueId: "1",
};

export const defaultMintForm: MintFormValues = {
  to: "",
  amount: "100",
};

export const defaultCreateIssueForm: CreateIssueFormValues = {
  repoId: "1",
  issueId: "1",
  prize: "100",
};

export const defaultStakeForm: StakeFormValues = {
  repoId: "1",
  issueId: "1",
  prId: "101",
  amount: "50",
};

export const defaultSolveForm: SolveFormValues = {
  repoId: "1",
  issueId: "1",
  winningIndex: "1",
};
