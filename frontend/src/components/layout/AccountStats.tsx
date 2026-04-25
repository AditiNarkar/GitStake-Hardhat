import type { AccountSnapshot } from "../../types/blockchain";
import { StatCard } from "../common/StatCard";

interface AccountStatsProps {
  account: AccountSnapshot;
}

export function AccountStats({ account }: AccountStatsProps) {
  return (
    <section className="stats-grid">
      <StatCard label="GST balance" value={`${account.tokenBalance} GST`} />
      <StatCard
        label="Pending rewards"
        value={`${account.pendingRewards} GST`}
      />
      <StatCard
        label="Pending refunds"
        value={`${account.pendingRefunds} GST`}
      />
      <StatCard
        label="Treasury balance"
        value={`${account.treasuryBalance} GST`}
      />
    </section>
  );
}
