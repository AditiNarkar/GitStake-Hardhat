interface HeroSectionProps {
  connected: boolean;
  busy: boolean;
  onConnect: () => void;
  onSwitchNetwork: () => void;
  onRefresh: () => void;
}

export function HeroSection({
  connected,
  busy,
  onConnect,
  onSwitchNetwork,
  onRefresh,
}: HeroSectionProps) {
  return (
    <section className="hero">
      <div className="hero__content">
        <div>
          <p className="eyebrow">GitStake Workspace</p>
          <h1>Stake on Issues, Earn Rewards, Build Faster.</h1>
          <p className="lede">
            A decentralized staking system that turns GitHub contributions into
            a competitive and rewarding ecosystem.
          </p>
        </div>
      </div>

      <div className="hero__actions">
        <button
          className="button button--primary"
          onClick={onConnect}
          disabled={busy}
        >
          {connected ? "Reconnect Wallet" : "Connect Wallet"}
        </button>
        <button
          className="button button--secondary"
          onClick={onSwitchNetwork}
          disabled={busy}
        >
          Switch Network
        </button>
        <button
          className="button button--ghost"
          onClick={onRefresh}
          disabled={busy || !connected}
        >
          Refresh Data
        </button>
      </div>

      <div className="hero__features">
        <div className="hero-feature">
          <span className="label">Persistence</span>
          <strong>Refresh-safe wallet restore</strong>
        </div>
        <div className="hero-feature">
          <span className="label">Routing</span>
          <strong>Fast local and public chain switching</strong>
        </div>
        <div className="hero-feature">
          <span className="label">Visibility</span>
          <strong>Live account, issue, and bounty snapshots</strong>
        </div>
      </div>

      <div className="hero__footnote">
        <span
          className={`status-chip ${connected ? "status-chip--solved" : "status-chip--open"}`}
        >
          {connected ? "Session active" : "Awaiting wallet"}
        </span>
        <span className="hero__hint">
          Connection state is restored on refresh when the wallet stays
          authorized.
        </span>
      </div>
    </section>
  );
}
