import hre from "hardhat";

async function main() {
  const connection = await hre.network.connect();
  const { ethers } = connection;
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Token = await ethers.getContractFactory("GitstakeToken");
  const token = await Token.deploy(1_000_000);
  console.log("Token deployed to:", await token.getAddress());

  const Staking = await ethers.getContractFactory("GitHubStaking");
  const staking = await Staking.deploy(await token.getAddress());
  console.log("Staking deployed to:", await staking.getAddress());
}

main().catch(console.error);
