interface WalletSummaryProps {
  walletLabel: string;
  networkLabel: string;
  contractsReady: boolean;
}

export function WalletSummary({
  walletLabel,
  networkLabel,
  contractsReady,
}: WalletSummaryProps) {
  return (
    <section className="panel panel--col panel--summary">
      <div className="panel__block panel__block--summary">
        <span className="label">Wallet</span>
        <strong>{walletLabel}</strong>
      </div>
      <div className="panel__block panel__block--summary">
        <span className="label">Active network</span>
        <strong>{networkLabel}</strong>
      </div>
      <div className="panel__block panel__block--summary">
        <span className="label">Contracts</span>
        <strong>{contractsReady ? "Configured" : "Missing addresses"}</strong>
      </div>
    </section>
  );
}
