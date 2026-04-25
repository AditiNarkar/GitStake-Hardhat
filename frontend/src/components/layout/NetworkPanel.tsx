import { chainConfigs } from "../../lib/blockchain/config";
import { shortAddress } from "../../lib/blockchain/format";

interface NetworkPanelProps {
  selectedChainId: number;
  status: string;
  onSelect: (chainId: number) => void;
}

export function NetworkPanel({
  selectedChainId,
  status,
  onSelect,
}: NetworkPanelProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Network routing</p>
          <h2>Route transactions with clear deployment visibility</h2>
          <p className="panel__subcopy">
            Target local testing now, while keeping public environments ready
            for later rollout and verification.
          </p>
        </div>
        <div className="network-pills">
          {chainConfigs.map((chain) => (
            <button
              key={chain.chainId}
              type="button"
              className={`pill-button${selectedChainId === chain.chainId ? " pill-button--active" : ""}`}
              onClick={() => onSelect(chain.chainId)}
            >
              {chain.label}
            </button>
          ))}
        </div>
      </div>

      <div className="status-banner">
        <span className="status-banner__label">Live status</span>
        <p className="status">{status}</p>
      </div>

      <div className="address-grid">
        {chainConfigs.map((chain) => (
          <div key={chain.chainId} className="address-card">
            <span className="label">{chain.label}</span>
            <span>Token: {shortAddress(chain.tokenAddress)}</span>
            <span>Staking: {shortAddress(chain.stakingAddress)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
