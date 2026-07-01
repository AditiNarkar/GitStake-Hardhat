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

export type StatusTone = "success" | "error" | "info";
export type StatusSection =
  | "workspace"
  | "network"
  | "funding"
  | "issueLifecycle"
  | "claims"
  | "inspector"
  | "board";

export interface SectionStatus {
  tone: StatusTone;
  message: string;
}

export function useGitStake() {
  const defaultChain = getDefaultChainConfig();
  const [session, setSession] = useState<WalletSession | null>(null);
  const [selectedChainId, setSelectedChainId] = useState(defaultChain.chainId);
  const [account, setAccount] = useState<AccountSnapshot>(emptyAccountSnapshot);
  const [issue, setIssue] = useState<IssueSnapshot>(emptyIssueSnapshot);
  const [bounties, setBounties] = useState<BountySummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [sectionStatus, setSectionStatus] = useState<
    Partial<Record<StatusSection, SectionStatus>>
  >({
    workspace: {
      tone: "info",
      message: "Connect your wallet to begin.",
    },
  });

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

  function updateSectionStatus(
    section: StatusSection,
    tone: StatusTone,
    message: string,
  ) {
    setSectionStatus((current) => ({
      ...current,
      [section]: { tone, message },
    }));
  }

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
          updateSectionStatus("inspector", "error", getErrorMessage(error));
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
        updateSectionStatus(
          "workspace",
          "success",
          `Restored ${shortAddress(restoredSession.address)} on ${getChainConfig(restoredSession.chainId)?.label ?? "unknown network"}.`,
        );
      } catch (error) {
        if (!cancelled) {
          clearStoredWalletPreference();
          updateSectionStatus("workspace", "error", getErrorMessage(error));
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
          updateSectionStatus(
            "workspace",
            "error",
            "Wallet disconnected from the browser. Reconnect to continue.",
          );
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
            updateSectionStatus(
              "workspace",
              "success",
              `Wallet changed to ${shortAddress(nextSession.address)} on ${getChainConfig(nextSession.chainId)?.label ?? "unknown network"}.`,
            );
          } catch (error) {
            updateSectionStatus("workspace", "error", getErrorMessage(error));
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
            updateSectionStatus(
              "network",
              "success",
              `Network changed to ${getChainConfig(nextSession.chainId)?.label ?? "chain " + nextSession.chainId}.`,
            );
          } catch (error) {
            updateSectionStatus("network", "error", getErrorMessage(error));
          }
        })();
      },
      onDisconnect: () => {
        clearStoredWalletPreference();
        setSession(null);
        setAccount(emptyAccountSnapshot);
        setIssue(emptyIssueSnapshot);
        setBounties([]);
        updateSectionStatus(
          "workspace",
          "error",
          "Wallet disconnected. Reconnect to continue.",
        );
      },
    });

    return unsubscribe;
  }, [session]);

  async function refresh(section: StatusSection, successMessage?: string) {
    if (!session) {
      updateSectionStatus(section, "error", "Connect your wallet first.");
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
      if (successMessage) {
        updateSectionStatus(section, "success", successMessage);
      }
    } catch (error) {
      updateSectionStatus(section, "error", getErrorMessage(error));
    }
  }

  async function handleConnect() {
    setBusy(true);
    updateSectionStatus("workspace", "info", "Requesting wallet connection...");

    try {
      const nextSession = await connectWallet();
      setSession(nextSession);
      setSelectedChainId(nextSession.chainId);
      updateSectionStatus(
        "workspace",
        "success",
        `Connected ${shortAddress(nextSession.address)} on ${getChainConfig(nextSession.chainId)?.label ?? "unknown network"}.`,
      );
    } catch (error) {
      updateSectionStatus("workspace", "error", getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchNetwork() {
    if (!targetChain) {
      return;
    }

    setBusy(true);
    updateSectionStatus(
      "network",
      "info",
      `Switching to ${targetChain.label}...`,
    );

    try {
      await switchOrAddChain(targetChain);
      const nextSession = await restoreWalletSession();

      if (!nextSession) {
        throw new Error("Wallet account is not available after switching networks.");
      }

      setSession(nextSession);
      setSelectedChainId(nextSession.chainId);
      updateSectionStatus("network", "success", `Switched to ${targetChain.label}.`);
    } catch (error) {
      updateSectionStatus("network", "error", getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function runAction(
    section: StatusSection,
    message: string,
    action: (currentSession: WalletSession) => Promise<void>,
  ) {
    if (!session) {
      updateSectionStatus(section, "error", "Connect your wallet first.");
      return;
    }

    setBusy(true);

    try {
      await action(session);
      const snapshot = await loadSnapshots(
        session,
        issueLookup.repoId,
        issueLookup.issueId,
      );
      setAccount(snapshot.account);
      setIssue(snapshot.issue);
      setBounties(snapshot.bounties);
      updateSectionStatus(section, "success", message);
    } catch (error) {
      updateSectionStatus(section, "error", getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return {
    session,
    account,
    issue,
    bounties,
    sectionStatus,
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
      runAction("funding", "Approval confirmed.", (current) =>
        approveToken(current, approveAmount),
      ),
    mint: () =>
      runAction("funding", "Minted GST successfully.", (current) =>
        mintToken(current, mintForm.to, mintForm.amount),
      ),
    createIssue: () =>
      runAction("issueLifecycle", "Issue created.", (current) =>
        createIssue(
          current,
          createForm.repoId,
          createForm.issueId,
          createForm.prize,
        ),
      ),
    stake: () =>
      runAction("issueLifecycle", "Stake submitted.", (current) =>
        stakeOnIssue(
          current,
          stakeForm.repoId,
          stakeForm.issueId,
          stakeForm.prId,
          stakeForm.amount,
        ),
      ),
    solve: () =>
      runAction("issueLifecycle", "Issue marked as solved.", (current) =>
        markSolved(
          current,
          solveForm.repoId,
          solveForm.issueId,
          solveForm.winningIndex,
        ),
      ),
    claimReward: () => runAction("claims", "Reward claimed.", claimReward),
    claimRefund: () => runAction("claims", "Refund claimed.", claimRefund),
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
