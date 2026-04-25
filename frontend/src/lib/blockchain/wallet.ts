import { BrowserProvider } from "ethers";
import type { ChainConfig, WalletSession } from "../../types/blockchain";
import {
  detectWalletPreference,
  getInjectedProvider,
  getProviderErrorCode,
  type WalletPreference,
} from "./provider";

const walletPreferenceStorageKey = "gitstake.wallet.preference";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function storeWalletPreference(preference: WalletPreference) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(walletPreferenceStorageKey, preference);
}

export function getStoredWalletPreference(): WalletPreference {
  if (!canUseStorage()) {
    return "any";
  }

  const preference = window.localStorage.getItem(walletPreferenceStorageKey);
  return preference === "metamask" || preference === "phantom"
    ? preference
    : "any";
}

export function clearStoredWalletPreference() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(walletPreferenceStorageKey);
}

async function createWalletSession(
  preference: WalletPreference,
  requestAccounts: boolean,
): Promise<WalletSession | null> {
  const injectedProvider = getInjectedProvider(preference);

  if (!injectedProvider) {
    throw new Error(
      "No wallet detected. Install MetaMask or another injected wallet.",
    );
  }

  const provider = new BrowserProvider(injectedProvider);

  if (requestAccounts) {
    await provider.send("eth_requestAccounts", []);
  } else {
    const accounts = await provider.send("eth_accounts", []);

    if (!Array.isArray(accounts) || accounts.length === 0) {
      return null;
    }
  }

  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  const resolvedPreference = detectWalletPreference(injectedProvider);

  storeWalletPreference(resolvedPreference);

  return {
    provider,
    signer,
    address: await signer.getAddress(),
    chainId: Number(network.chainId),
  } satisfies WalletSession;
}

export async function connectWallet(
  preference: WalletPreference = getStoredWalletPreference(),
): Promise<WalletSession> {
  const session = await createWalletSession(preference, true);

  if (!session) {
    throw new Error("Wallet account is not available.");
  }

  return session;
}

export async function restoreWalletSession(
  preference: WalletPreference = getStoredWalletPreference(),
): Promise<WalletSession | null> {
  return createWalletSession(preference, false);
}

export async function switchOrAddChain(chain: ChainConfig) {
  const injectedProvider = getInjectedProvider();

  if (!injectedProvider) {
    throw new Error("No wallet detected.");
  }

  try {
    await injectedProvider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chain.chainHex }],
    });
  } catch (error) {
    if (getProviderErrorCode(error) !== 4902) {
      throw error;
    }

    await injectedProvider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: chain.chainHex,
          chainName: chain.label,
          rpcUrls: [chain.rpcUrl],
          nativeCurrency: {
            name: chain.currencySymbol,
            symbol: chain.currencySymbol,
            decimals: 18,
          },
          blockExplorerUrls: chain.blockExplorerUrl
            ? [chain.blockExplorerUrl]
            : undefined,
        },
      ],
    });
  }
}

export function subscribeToWalletEvents(
  preference: WalletPreference,
  handlers: {
    onAccountsChanged: (accounts: string[]) => void;
    onChainChanged: (chainIdHex: string) => void;
    onDisconnect: () => void;
  },
) {
  const injectedProvider = getInjectedProvider(preference);

  if (!injectedProvider?.on || !injectedProvider.removeListener) {
    return () => undefined;
  }

  const handleAccountsChanged = (accounts: unknown) => {
    handlers.onAccountsChanged(Array.isArray(accounts) ? accounts as string[] : []);
  };

  const handleChainChanged = (chainIdHex: unknown) => {
    if (typeof chainIdHex === "string") {
      handlers.onChainChanged(chainIdHex);
    }
  };

  const handleDisconnect = () => {
    handlers.onDisconnect();
  };

  injectedProvider.on("accountsChanged", handleAccountsChanged);
  injectedProvider.on("chainChanged", handleChainChanged);
  injectedProvider.on("disconnect", handleDisconnect);

  return () => {
    injectedProvider.removeListener?.("accountsChanged", handleAccountsChanged);
    injectedProvider.removeListener?.("chainChanged", handleChainChanged);
    injectedProvider.removeListener?.("disconnect", handleDisconnect);
  };
}
