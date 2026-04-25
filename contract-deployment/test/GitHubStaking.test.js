import { expect } from "chai";
import { ethers as ethersLib } from "ethers";
import { network } from "hardhat";

describe("GitHubStaking", function () {
  let ethers;
  let token, staking;
  let owner, creator, staker1, staker2;

  const PRIZE = ethersLib.parseEther("100");
  const STAKE1 = ethersLib.parseEther("50");
  const STAKE2 = ethersLib.parseEther("30");

  beforeEach(async () => {
    ({ ethers } = await network.connect());
    [owner, creator, staker1, staker2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("GitstakeToken");
    token = await Token.deploy(1_000_000);

    const Staking = await ethers.getContractFactory("GitHubStaking");
    staking = await Staking.deploy(await token.getAddress());

    await token.mint(creator.address, 100);
    await token.mint(staker1.address, 50);
    await token.mint(staker2.address, 30);

    await token.connect(creator).approve(await staking.getAddress(), PRIZE);
    await token.connect(staker1).approve(await staking.getAddress(), STAKE1);
    await token.connect(staker2).approve(await staking.getAddress(), STAKE2);
  });

  it("creates an issue", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    const issue = await staking.getIssue(1, 1);

    expect(issue.creator).to.equal(creator.address);
    expect(issue.prize).to.equal(PRIZE);
  });

  it("allows staking on an issue", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    await staking.connect(staker1).stakeOnIssue(1, 1, 101, STAKE1);
    const stake = await staking.getStake(1, 1, 1);

    expect(stake.user).to.equal(staker1.address);
  });

  it("marks issue solved and distributes correctly", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    await staking.connect(staker1).stakeOnIssue(1, 1, 101, STAKE1);
    await staking.connect(staker2).stakeOnIssue(1, 1, 102, STAKE2);

    await staking.connect(creator).markSolved(1, 1, 1);

    expect(await staking.pendingRewards(staker1.address)).to.equal(
      PRIZE + STAKE1,
    );

    const expectedRefund = (STAKE2 * 70n) / 100n;
    expect(await staking.pendingRefunds(staker2.address)).to.equal(
      expectedRefund,
    );

    const expectedTreasury = STAKE2 - expectedRefund;
    expect(await staking.treasuryBalance()).to.equal(expectedTreasury);
  });

  it("lets winner claim reward", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    await staking.connect(staker1).stakeOnIssue(1, 1, 101, STAKE1);
    await staking.connect(creator).markSolved(1, 1, 1);

    const before = await token.balanceOf(staker1.address);
    await staking.connect(staker1).claimReward();
    const after = await token.balanceOf(staker1.address);

    expect(after - before).to.equal(PRIZE + STAKE1);
  });

  it("blocks double staking", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    await staking.connect(staker1).stakeOnIssue(1, 1, 101, STAKE1);

    await expect(
      staking.connect(staker1).stakeOnIssue(1, 1, 101, STAKE1),
    ).to.be.revertedWith("Already staked");
  });

  it("blocks creator from staking", async () => {
    await staking.connect(creator).createIssue(1, 1, PRIZE);
    await token.connect(creator).approve(await staking.getAddress(), STAKE1);

    await expect(
      staking.connect(creator).stakeOnIssue(1, 1, 101, STAKE1),
    ).to.be.revertedWith("Creator cannot stake");
  });
});
