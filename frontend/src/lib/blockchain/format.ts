import { formatUnits, parseUnits } from "ethers";

export function shortAddress(address: string) {
  if (!address || address === "0x0000000000000000000000000000000000000000") {
    return "Not set";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function parseTokenAmount(amount: string) {
  return parseUnits(amount || "0", 18);
}

export function formatTokenAmount(value: bigint) {
  return Number(formatUnits(value, 18)).toLocaleString(undefined, {
    maximumFractionDigits: 4,
  });
}
