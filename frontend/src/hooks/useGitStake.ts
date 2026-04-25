import { useEffect, useState } from "react";
import {
  approveToken,
  claimRefund,
  claimReward,
  createIssue,
  markSolved,
  mintToken,
  readAccountSnapshot,
  readAllBounties,
  readIssue,
  stakeOnIssue,
} from "../lib/blockchain/contracts";
import {
  getChainConfig,
  getContractsReady,
  getDefaultChainConfig,
} from "../lib/blockchain/config";
import { getErrorMessage } from "../lib/blockchain/errors";
import { shortAddress } from "../lib/blockchain/format";
import {
  clearStoredWalletPreference,
  connectWallet,
  getStoredWalletPreference,
  restoreWalletSession,
  subscribeToWalletEvents,
  switchOrAddChain,
} from "../lib/blockchain/wallet";
import {
  defaultCreateIssueForm,
  defaultIssueLookup,
  defaultMintForm,
  defaultSolveForm,
  defaultStakeForm,
  emptyAccountSnapshot,
  emptyIssueSnapshot,
} from "../types/forms";
import type {
  AccountSnapshot,
  BountySummary,
  CreateIssueFormValues,
  IssueLookup,
  IssueSnapshot,
  MintFormValues,
  SolveFormValues,
  StakeFormValues,
  WalletSession,
} from "../types/blockchain";

export function useGitStake() {
  const defaultChain = getDefaultChainConfig();
  const [session, setSession] = useState<WalletSession | null>(null);
  const [selectedChainId, setSelectedChainId] = useState(defaultChain.chainId);
  const [account, setAccount] = useState<AccountSnapshot>(emptyAccountSnapshot);
  const [issue, setIssue] = useState<IssueSnapshot>(emptyIssueSnapshot);
  const [bounties, setBounties] = useState<BountySummary[]>([]);
  const [status, setStatus] = useState(
    "Connect your wallet, switch to Hardhat Local, and deploy contracts to localhost for a full loop.",
  );
  const [busy, setBusy] = useState(false);

  const [issueLookup, setIssueLookup] =
    useState<IssueLookup>(defaultIssueLookup);
  const [mintForm, setMintForm] = useState<MintFormValues>(defaultMintForm);
  const [approveAmount, setApproveAmount] = useState("250");
  const [createForm, setCreateForm] = useState<CreateIssueFormValues>(
    defaultCreateIssueForm,
  );
  const [stakeForm, setStakeForm] = useState<StakeFormValues>(defaultStakeForm);
  const [solveForm, setSolveForm] = useState<SolveFormValues>(defaultSolveForm);

  const activeChain = getChainConfig(session?.chainId ?? selectedChainId);
  const targetChain = getChainConfig(selectedChainId);
  const contractsReady = getContractsReady(session?.chainId ?? selectedChainId);

  useEffect(() => {
    if (!session) {
      return;
    }

    setMintForm((current) => ({
      ...current,
      to: current.to || session.address,
    }));
  }, [session]);

  useEffect(() => {
    if (!session) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const snapshot = await loadSnapshots(
          session,
          issueLookup.repoId,
          issueLookup.issueId,
        );

        if (cancelled) {
          return;
        }

        setAccount(snapshot.account);
        setIssue(snapshot.issue);
        setBounties(snapshot.bounties);
      } catch (error) {
        if (!cancelled) {
          setStatus(getErrorMessage(error));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session, issueLookup.repoId, issueLookup.issueId]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const restoredSession = await restoreWalletSession();

        if (!restoredSession || cancelled) {
          return;
        }

        setSession(restoredSession);
        setSelectedChainId(restoredSession.chainId);
        setStatus(
          `Restored ${shortAddress(restoredSession.address)} on ${getChainConfig(restoredSession.chainId)?.label ?? "unknown network"}.`,
        );
      } catch (error) {
        if (!cancelled) {
          clearStoredWalletPreference();
          setStatus(getErrorMessage(error));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session) {
      return;
    }

    const unsubscribe = subscribeToWalletEvents(getStoredWalletPreference(), {
      onAccountsChanged: (accounts) => {
        if (accounts.length === 0) {
          clearStoredWalletPreference();
          setSession(null);
          setAccount(emptyAccountSnapshot);
          setIssue(emptyIssueSnapshot);
          setBounties([]);
          setStatus("Wallet disconnected from the browser. Reconnect to continue.");
          return;
        }

        void (async () => {
          try {
            const nextSession = await restoreWalletSession();

            if (!nextSession) {
              return;
            }

            setSession(nextSession);
            setSelectedChainId(nextSession.chainId);
            setStatus(
              `Wallet changed to ${shortAddress(nextSession.address)} on ${getChainConfig(nextSession.chainId)?.label ?? "unknown network"}.`,
            );
          } catch (error) {
            setStatus(getErrorMessage(error));
          }
        })();
      },
      onChainChanged: (chainIdHex) => {
        const chainId = Number.parseInt(chainIdHex, 16);

        if (Number.isFinite(chainId)) {
          setSelectedChainId(chainId);
        }

        void (async () => {
          try {
            const nextSession = await restoreWalletSession();

            if (!nextSession) {
              return;
            }

            setSession(nextSession);
            setStatus(
              `Network changed to ${getChainConfig(nextSession.chainId)?.label ?? "chain " + nextSession.chainId}.`,
            );
          } catch (error) {
            setStatus(getErrorMessage(error));
          }
        })();
      },
      onDisconnect: () => {
        clearStoredWalletPreference();
        setSession(null);
        setAccount(emptyAccountSnapshot);
        setIssue(emptyIssueSnapshot);
        setBounties([]);
        setStatus("Wallet disconnected. Reconnect to continue.");
      },
    });

    return unsubscribe;
  }, [session]);

  async function refresh() {
    if (!session) {
      return;
    }

    try {
      const snapshot = await loadSnapshots(
        session,
        issueLookup.repoId,
        issueLookup.issueId,
      );
      setAccount(snapshot.account);
      setIssue(snapshot.issue);
      setBounties(snapshot.bounties);
    } catch (error) {
      setStatus(getErrorMessage(error));
    }
  }

  async function handleConnect() {
    setBusy(true);
    setStatus("Requesting wallet connection...");

    try {
      const nextSession = await connectWallet();
      setSession(nextSession);
      setSelectedChainId(nextSession.chainId);
      setStatus(
        `Connected ${shortAddress(nextSession.address)} on ${getChainConfig(nextSession.chainId)?.label ?? "unknown network"}.`,
      );
    } catch (error) {
      setStatus(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchNetwork() {
    if (!targetChain) {
      return;
    }

    setBusy(true);

    try {
      await switchOrAddChain(targetChain);
      const nextSession = await restoreWalletSession();

      if (!nextSession) {
        throw new Error("Wallet account is not available after switching networks.");
      }

      setSession(nextSession);
      setSelectedChainId(nextSession.chainId);
      setStatus(`Switched to ${targetChain.label}.`);
    } catch (error) {
      setStatus(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function runAction(
    message: string,
    action: (currentSession: WalletSession) => Promise<void>,
  ) {
    if (!session) {
      setStatus("Connect your wallet first.");
      return;
    }

    setBusy(true);

    try {
      await action(session);
      await refresh();
      setStatus(message);
    } catch (error) {
      setStatus(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return {
    session,
    account,
    issue,
    bounties,
    status,
    busy,
    issueLookup,
    mintForm,
    approveAmount,
    createForm,
    stakeForm,
    solveForm,
    activeChain,
    contractsReady,
    selectedChainId,
    setSelectedChainId,
    setIssueLookup,
    setMintForm,
    setApproveAmount,
    setCreateForm,
    setStakeForm,
    setSolveForm,
    handleConnect,
    handleSwitchNetwork,
    refresh,
    approve: () =>
      runAction("Approval confirmed.", (current) =>
        approveToken(current, approveAmount),
      ),
    mint: () =>
      runAction("Minted GST successfully.", (current) =>
        mintToken(current, mintForm.to, mintForm.amount),
      ),
    createIssue: () =>
      runAction("Issue created.", (current) =>
        createIssue(
          current,
          createForm.repoId,
          createForm.issueId,
          createForm.prize,
        ),
      ),
    stake: () =>
      runAction("Stake submitted.", (current) =>
        stakeOnIssue(
          current,
          stakeForm.repoId,
          stakeForm.issueId,
          stakeForm.prId,
          stakeForm.amount,
        ),
      ),
    solve: () =>
      runAction("Issue marked as solved.", (current) =>
        markSolved(
          current,
          solveForm.repoId,
          solveForm.issueId,
          solveForm.winningIndex,
        ),
      ),
    claimReward: () => runAction("Reward claimed.", claimReward),
    claimRefund: () => runAction("Refund claimed.", claimRefund),
  };
}

async function loadSnapshots(
  session: WalletSession,
  repoId: string,
  issueId: string,
) {
  const [account, issue, bounties] = await Promise.all([
    readAccountSnapshot(session),
    readIssue(session, repoId, issueId),
    readAllBounties(session),
  ]);

  return { account, issue, bounties };
}
