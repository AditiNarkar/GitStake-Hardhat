import type { BrowserProvider, JsonRpcSigner } from "ethers";

export type SupportedChainKey = "localhost" | "sepolia" | "polygon";

export interface ChainConfig {
  key: SupportedChainKey;
  chainId: number;
  chainHex: string;
  label: string;
  rpcUrl: string;
  currencySymbol: string;
  blockExplorerUrl?: string;
  tokenAddress: string;
  stakingAddress: string;
}

export interface WalletSession {
  provider: BrowserProvider;
  signer: JsonRpcSigner;
  address: string;
  chainId: number;
}

export interface AccountSnapshot {
  tokenBalance: string;
  pendingRewards: string;
  pendingRefunds: string;
  treasuryBalance: string;
}

export interface IssueSnapshot {
  creator: string;
  prize: string;
  solved: boolean;
  winner: string;
  totalStake: string;
  stakeCount: string;
}

export interface BountySummary extends IssueSnapshot {
  repoId: string;
  issueId: string;
}

export interface IssueLookup {
  repoId: string;
  issueId: string;
}

export interface MintFormValues {
  to: string;
  amount: string;
}

export interface CreateIssueFormValues {
  repoId: string;
  issueId: string;
  prize: string;
}

export interface StakeFormValues {
  repoId: string;
  issueId: string;
  prId: string;
  amount: string;
}

export interface SolveFormValues {
  repoId: string;
  issueId: string;
  winningIndex: string;
}
