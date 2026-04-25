import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import hre from "hardhat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_ADDRESSES = {
  localhost: {
    chainId: 31337,
    label: "Hardhat Local",
    tokenAddress: "",
    stakingAddress: "",
  },
  sepolia: {
    chainId: 11155111,
    label: "Sepolia",
    tokenAddress: "",
    stakingAddress: "",
  },
  polygon: {
    chainId: 137,
    label: "Polygon",
    tokenAddress: "",
    stakingAddress: "",
  },
} as const;

async function exportFrontendContracts(
  networkName: string,
  tokenAddress: string,
  stakingAddress: string,
) {
  const frontendContractsDir = path.resolve(
    __dirname,
    "../../frontend/src/contracts",
  );
  const addressesPath = path.join(frontendContractsDir, "addresses.json");

  await mkdir(frontendContractsDir, { recursive: true });

  const tokenArtifact = await hre.artifacts.readArtifact("GitstakeToken");
  const stakingArtifact = await hre.artifacts.readArtifact("GitHubStaking");
  const existingAddresses = await readExistingAddresses(addressesPath);
  const frontendNetworkName = resolveFrontendNetworkName(networkName);
  const nextAddresses = {
    ...DEFAULT_ADDRESSES,
    ...existingAddresses,
    [frontendNetworkName]: {
      ...DEFAULT_ADDRESSES[frontendNetworkName],
      ...(existingAddresses[frontendNetworkName] ?? {}),
      tokenAddress,
      stakingAddress,
    },
  };

  await writeFile(
    path.join(frontendContractsDir, "GitstakeToken.json"),
    JSON.stringify({ abi: tokenArtifact.abi }, null, 2),
  );

  await writeFile(
    path.join(frontendContractsDir, "GitHubStaking.json"),
    JSON.stringify({ abi: stakingArtifact.abi }, null, 2),
  );

  await writeFile(addressesPath, JSON.stringify(nextAddresses, null, 2));

  console.log(`Copied ABIs to: ${frontendContractsDir}`);
  console.log(`Updated address book for: ${frontendNetworkName}`);
}

async function readExistingAddresses(addressesPath: string) {
  try {
    const raw = await readFile(addressesPath, "utf8");
    return JSON.parse(raw) as Partial<typeof DEFAULT_ADDRESSES>;
  } catch {
    return {};
  }
}

function resolveFrontendNetworkName(networkName: string) {
  if (networkName === "localhost" || networkName === "sepolia") {
    return networkName;
  }

  if (networkName === "polygon") {
    return "polygon";
  }

  return "localhost";
}

async function main() {
  const connection = await hre.network.connect();
  const { ethers } = connection;
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Token = await ethers.getContractFactory("GitstakeToken");
  const token = await Token.deploy(1_000_000);
  await token.waitForDeployment();
  console.log("Token deployed to:", await token.getAddress());

  const Staking = await ethers.getContractFactory("GitHubStaking");
  const staking = await Staking.deploy(await token.getAddress());
  await staking.waitForDeployment();
  console.log("Staking deployed to:", await staking.getAddress());

  await exportFrontendContracts(
    connection.networkName,
    await token.getAddress(),
    await staking.getAddress(),
  );
}

main().catch(console.error);
