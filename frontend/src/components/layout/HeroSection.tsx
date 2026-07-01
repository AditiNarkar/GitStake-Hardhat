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
          <h3>Stake on Issues, Earn Rewards, Build Faster.</h3>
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
    </section>
  );
}
