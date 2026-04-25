interface InjectedEthereumProvider {
  isMetaMask?: boolean;
  isPhantom?: boolean;
  providers?: InjectedEthereumProvider[];
  on?(event: string, listener: (...args: unknown[]) => void): void;
  removeListener?(event: string, listener: (...args: unknown[]) => void): void;
  request(args: {
    method: string;
    params?: unknown[] | object;
  }): Promise<unknown>;
}

interface PhantomEthereumProvider extends InjectedEthereumProvider {
  isPhantom: true;
}

declare global {
  interface Window {
    ethereum?: InjectedEthereumProvider;
    phantom?: {
      ethereum?: PhantomEthereumProvider;
    };
  }
}

export type WalletPreference = "metamask" | "phantom" | "any";

export function getInjectedProvider(preference: WalletPreference = "any") {
  // Phantom injects its own `window.phantom.ethereum` separate from `window.ethereum`
  const phantomProvider = window.phantom?.ethereum;
  const ethereum = window.ethereum;

  if (preference === "phantom") {
    return phantomProvider ?? getPhantomFromEthereum(ethereum) ?? undefined;
  }

  if (preference === "metamask") {
    return getMetaMaskFromEthereum(ethereum);
  }

  // "any" — prefer MetaMask, then Phantom, then whatever is injected
  if (ethereum?.providers?.length) {
    return (
      ethereum.providers.find((p) => p.isMetaMask) ??
      ethereum.providers.find((p) => p.isPhantom) ??
      ethereum.providers[0]
    );
  }

  if (ethereum) {
    return ethereum;
  }

  // Fall back to Phantom's dedicated namespace
  return phantomProvider;
}

export function detectWalletPreference(
  provider: InjectedEthereumProvider | undefined,
): WalletPreference {
  if (!provider) {
    return "any";
  }

  if (provider.isMetaMask) {
    return "metamask";
  }

  if (provider.isPhantom) {
    return "phantom";
  }

  return "any";
}

function getMetaMaskFromEthereum(
  ethereum: InjectedEthereumProvider | undefined,
) {
  if (!ethereum) return undefined;

  if (ethereum.providers?.length) {
    return ethereum.providers.find((p) => p.isMetaMask);
  }

  return ethereum.isMetaMask ? ethereum : undefined;
}

function getPhantomFromEthereum(
  ethereum: InjectedEthereumProvider | undefined,
) {
  if (!ethereum) return undefined;

  if (ethereum.providers?.length) {
    return ethereum.providers.find((p) => p.isPhantom);
  }

  return ethereum.isPhantom ? ethereum : undefined;
}

export function getProviderErrorCode(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "number"
  ) {
    return error.code;
  }

  return undefined;
}
