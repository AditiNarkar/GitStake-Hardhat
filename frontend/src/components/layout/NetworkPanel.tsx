import { chainConfigs } from "../../lib/blockchain/config";
import { shortAddress } from "../../lib/blockchain/format";

interface NetworkPanelProps {
  selectedChainId: number;
  onSelect: (chainId: number) => void;
}

export function NetworkPanel({ selectedChainId, onSelect }: NetworkPanelProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Network Configuration</p>
          <h2>Target chain</h2>
          <p className="panel__subcopy">
            Select the chain you want the wallet and contract calls to use.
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
