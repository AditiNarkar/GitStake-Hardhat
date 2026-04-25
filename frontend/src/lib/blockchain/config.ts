import addresses from "../../contracts/addresses.json";
import type { ChainConfig } from "../../types/blockchain";

type AddressBook = typeof addresses;

const addressBook = addresses as AddressBook;

export const chainConfigs: ChainConfig[] = [
  {
    key: "localhost",
    chainId: 31337,
    chainHex: "0x7a69",
    label: addressBook.localhost.label,
    rpcUrl: "http://127.0.0.1:8545",
    currencySymbol: "ETH",
    tokenAddress: addressBook.localhost.tokenAddress,
    stakingAddress: addressBook.localhost.stakingAddress,
  },
  {
    key: "sepolia",
    chainId: 11155111,
    chainHex: "0xaa36a7",
    label: addressBook.sepolia.label,
    rpcUrl: "https://sepolia.infura.io/v3/YOUR_KEY",
    currencySymbol: "ETH",
    blockExplorerUrl: "https://sepolia.etherscan.io",
    tokenAddress: addressBook.sepolia.tokenAddress,
    stakingAddress: addressBook.sepolia.stakingAddress,
  },
  {
    key: "polygon",
    chainId: 137,
    chainHex: "0x89",
    label: addressBook.polygon.label,
    rpcUrl: "https://polygon-rpc.com",
    currencySymbol: "POL",
    blockExplorerUrl: "https://polygonscan.com",
    tokenAddress: addressBook.polygon.tokenAddress,
    stakingAddress: addressBook.polygon.stakingAddress,
  },
];

export function getChainConfig(chainId: number) {
  return chainConfigs.find((chain) => chain.chainId === chainId) ?? null;
}

export function getDefaultChainConfig() {
  return chainConfigs[0];
}

export function getContractsReady(chainId: number) {
  const config = getChainConfig(chainId);
  return Boolean(config?.tokenAddress && config?.stakingAddress);
}
