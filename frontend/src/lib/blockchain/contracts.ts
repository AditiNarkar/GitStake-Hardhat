import { Contract, EventLog } from "ethers";
import stakingArtifact from "../../contracts/GitHubStaking.json";
import tokenArtifact from "../../contracts/GitstakeToken.json";
import type {
  AccountSnapshot,
  BountySummary,
  IssueSnapshot,
  WalletSession,
} from "../../types/blockchain";
import { getChainConfig } from "./config";
import { formatTokenAmount, parseTokenAmount } from "./format";

export function getContracts(session: WalletSession) {
  const chain = getChainConfig(session.chainId);

  if (!chain) {
    throw new Error("Unsupported network.");
  }

  if (!chain.tokenAddress || !chain.stakingAddress) {
    throw new Error(
      `Contracts are not configured for ${chain.label}. Run the deploy script for this network first.`,
    );
  }

  return {
    chain,
    token: new Contract(chain.tokenAddress, tokenArtifact.abi, session.signer),
    staking: new Contract(
      chain.stakingAddress,
      stakingArtifact.abi,
      session.signer,
    ),
  };
}

export async function readAccountSnapshot(session: WalletSession) {
  const { address } = session;
  const { token, staking } = getContracts(session);

  const [tokenBalance, pendingRewards, pendingRefunds, treasuryBalance] =
    await Promise.all([
      token.balanceOf(address),
      staking.pendingRewards(address),
      staking.pendingRefunds(address),
      staking.treasuryBalance(),
    ]);

  return {
    tokenBalance: formatTokenAmount(tokenBalance),
    pendingRewards: formatTokenAmount(pendingRewards),
    pendingRefunds: formatTokenAmount(pendingRefunds),
    treasuryBalance: formatTokenAmount(treasuryBalance),
  } satisfies AccountSnapshot;
}

export async function readIssue(
  session: WalletSession,
  repoId: string,
  issueId: string,
) {
  const { staking } = getContracts(session);
  const issue = await staking.getIssue(BigInt(repoId), BigInt(issueId));

  return {
    creator: issue.creator,
    prize: formatTokenAmount(issue.prize),
    solved: issue.solved,
    winner: issue.winner,
    totalStake: formatTokenAmount(issue.totalStake),
    stakeCount: issue.stakeCount.toString(),
  } satisfies IssueSnapshot;
}

export async function readAllBounties(session: WalletSession) {
  const { staking } = getContracts(session);
  const createdIssues = [...(await staking.queryFilter(staking.filters.IssueCreated()))]
    .reverse()
    .filter((event): event is EventLog => "args" in event);

  return Promise.all(
    createdIssues.map(async (event) => {
      const repoId = event.args[0].toString();
      const issueId = event.args[1].toString();
      const issue = await readIssue(session, repoId, issueId);

      return {
        repoId,
        issueId,
        ...issue,
      } satisfies BountySummary;
    }),
  );
}

export async function approveToken(session: WalletSession, amount: string) {
  const { chain, token } = getContracts(session);
  const tx = await token.approve(
    chain.stakingAddress,
    parseTokenAmount(amount),
  );
  await tx.wait();
}

export async function mintToken(
  session: WalletSession,
  to: string,
  amount: string,
) {
  try {
    console.log("session:", session);
    console.log("chainId:", session.chainId);
    console.log("signer:", session.signer);

    const { token } = getContracts(session);
    console.log("hhh", token);

    const tx = await token.mint(to, parseTokenAmount(amount));
    console.log("tx hash:", tx.hash);
    await tx.wait();
    console.log("minted!");
  } catch (err) {
    console.error("mintToken failed:", err);
    throw err;
  }
}

export async function createIssue(
  session: WalletSession,
  repoId: string,
  issueId: string,
  prize: string,
) {
  const { staking } = getContracts(session);
  const tx = await staking.createIssue(
    BigInt(repoId),
    BigInt(issueId),
    parseTokenAmount(prize),
  );
  await tx.wait();
}

export async function stakeOnIssue(
  session: WalletSession,
  repoId: string,
  issueId: string,
  prId: string,
  amount: string,
) {
  const { staking } = getContracts(session);
  const tx = await staking.stakeOnIssue(
    BigInt(repoId),
    BigInt(issueId),
    BigInt(prId),
    parseTokenAmount(amount),
  );
  await tx.wait();
}

export async function markSolved(
  session: WalletSession,
  repoId: string,
  issueId: string,
  winningIndex: string,
) {
  const { staking } = getContracts(session);
  const tx = await staking.markSolved(
    BigInt(repoId),
    BigInt(issueId),
    BigInt(winningIndex),
  );
  await tx.wait();
}

export async function claimReward(session: WalletSession) {
  const { staking } = getContracts(session);
  const tx = await staking.claimReward();
  await tx.wait();
}

export async function claimRefund(session: WalletSession) {
  const { staking } = getContracts(session);
  const tx = await staking.claimRefund();
  await tx.wait();
}
