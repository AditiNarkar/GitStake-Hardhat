import "./App.css";
import { StatusNotice } from "./components/common/StatusNotice";
import { AccountStats } from "./components/layout/AccountStats";
import { HeroSection } from "./components/layout/HeroSection";
import { NetworkPanel } from "./components/layout/NetworkPanel";
import { WalletSummary } from "./components/layout/WalletSummary";
import { BountyBoard } from "./components/sections/BountyBoard";
import { ClaimActions } from "./components/sections/ClaimActions";
import { IssueActions } from "./components/sections/IssueActions";
import { IssueInspector } from "./components/sections/IssueInspector";
import { PrimaryActions } from "./components/sections/PrimaryActions";
import { useGitStake } from "./hooks/useGitStake";
import { shortAddress } from "./lib/blockchain/format";

function App() {
  const {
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
    approve,
    mint,
    createIssue,
    stake,
    solve,
    claimReward,
    claimRefund,
  } = useGitStake();

  const walletLabel = session ? shortAddress(session.address) : "Not connected";
  const networkLabel = activeChain?.label ?? "Unknown";

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <h2 className="topbar__title">Wallet connection</h2>
        </div>
        <div className="topbar__badge">
          <span className={`status-chip ${session ? "status-chip--solved" : "status-chip--open"}`}>
            {session ? "Wallet connected" : "Wallet disconnected"}
          </span>
        </div>
      </section>

      <section className="hero-layout">
        <HeroSection
          connected={Boolean(session)}
          busy={busy}
          onConnect={() => void handleConnect()}
          onSwitchNetwork={() => void handleSwitchNetwork()}
          onRefresh={() =>
            void refresh("workspace", "Workspace data refreshed successfully.")
          }
        />

        <WalletSummary
          walletLabel={walletLabel}
          networkLabel={networkLabel}
          contractsReady={contractsReady}
        />
      </section>

      <StatusNotice status={sectionStatus.workspace} />

      <NetworkPanel
        selectedChainId={selectedChainId}
        onSelect={setSelectedChainId}
      />

      <StatusNotice status={sectionStatus.network} />

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h2>Account balances</h2>
          </div>
        </div>
        <AccountStats account={account} />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Funding actions</p>
            <h2>Prepare balances and approvals</h2>
          </div>
        </div>
        <PrimaryActions
          session={session}
          busy={busy}
          mintForm={mintForm}
          approveAmount={approveAmount}
          onMintFormChange={setMintForm}
          onApproveAmountChange={setApproveAmount}
          onMint={() => void mint()}
          onApprove={() => void approve()}
        />
        <StatusNotice status={sectionStatus.funding} />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Issue lifecycle</p>
            <h2>Create, back, and resolve issues</h2>
          </div>
        </div>
        <IssueActions
          session={session}
          busy={busy}
          createForm={createForm}
          stakeForm={stakeForm}
          solveForm={solveForm}
          onCreateFormChange={setCreateForm}
          onStakeFormChange={setStakeForm}
          onSolveFormChange={setSolveForm}
          onCreateIssue={() => void createIssue()}
          onStake={() => void stake()}
          onSolve={() => void solve()}
        />
        <StatusNotice status={sectionStatus.issueLifecycle} />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Claims</p>
            <h2>Close the loop on rewards and refunds</h2>
          </div>
        </div>
        <ClaimActions
          session={session}
          busy={busy}
          onClaimReward={() => void claimReward()}
          onClaimRefund={() => void claimRefund()}
        />
        <StatusNotice status={sectionStatus.claims} />
      </section>

      <section className="section-stack">
        <IssueInspector
          session={session}
          busy={busy}
          issueLookup={issueLookup}
          issue={issue}
          onIssueLookupChange={setIssueLookup}
          onRefresh={() =>
            void refresh("inspector", "Issue snapshot loaded successfully.")
          }
        />
        <StatusNotice status={sectionStatus.inspector} />
      </section>

      <section className="section-stack">
        <BountyBoard
          session={session}
          busy={busy}
          bounties={bounties}
          onRefresh={() =>
            void refresh("board", "Bounty board refreshed successfully.")
          }
          onInspect={(repoId, issueId) => setIssueLookup({ repoId, issueId })}
        />
        <StatusNotice status={sectionStatus.board} />
      </section>
    </main>
  );
}

export default App;
