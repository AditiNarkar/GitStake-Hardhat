// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GitHubStaking is Ownable {
    IERC20 public immutable token;

    uint256 public constant REFUND_PERCENT = 70;
    uint256 public constant TREASURY_PERCENT = 30;

    uint256 public treasuryBalance;

    constructor(address _token) Ownable(msg.sender) {
        token = IERC20(_token);
    }

    // -------------------- STRUCTS --------------------

    struct Stake {
        address user;
        uint256 amount;
        uint256 prId;
    }

    struct Issue {
        address creator;
        uint256 prize;
        bool solved;
        address winner;
        uint256 totalStake;
        uint256 stakeCount;
        mapping(uint256 => Stake) stakes;
        mapping(address => bool) hasStaked;
    }

    struct Repo {
        mapping(uint256 => Issue) issues;
    }

    // -------------------- STORAGE --------------------

    mapping(uint256 => Repo) repos;

    mapping(address => uint256) public pendingRewards;
    mapping(address => uint256) public pendingRefunds;

    // -------------------- EVENTS --------------------

    event IssueCreated(
        uint256 repoId,
        uint256 issueId,
        address creator,
        uint256 prize
    );
    event Staked(
        uint256 repoId,
        uint256 issueId,
        address user,
        uint256 amount,
        uint256 prId
    );
    event IssueSolved(uint256 repoId, uint256 issueId, address winner);

    // -------------------- CORE FUNCTIONS --------------------

    function createIssue(
        uint256 repoId,
        uint256 issueId,
        uint256 prize
    ) external {
        Issue storage issue = repos[repoId].issues[issueId];

        require(issue.creator == address(0), "Issue exists");
        require(prize > 0, "Invalid prize");

        require(
            token.transferFrom(msg.sender, address(this), prize),
            "Transfer failed"
        );

        issue.creator = msg.sender;
        issue.prize = prize;

        emit IssueCreated(repoId, issueId, msg.sender, prize);
    }

    function stakeOnIssue(
        uint256 repoId,
        uint256 issueId,
        uint256 prId,
        uint256 amount
    ) external {
        Issue storage issue = repos[repoId].issues[issueId];

        require(issue.creator != address(0), "Issue not found");
        require(!issue.solved, "Already solved");
        require(msg.sender != issue.creator, "Creator cannot stake");
        require(!issue.hasStaked[msg.sender], "Already staked");
        require(amount > 0, "Invalid amount");

        require(
            token.transferFrom(msg.sender, address(this), amount),
            "Transfer failed"
        );

        issue.stakeCount++;
        issue.stakes[issue.stakeCount] = Stake(msg.sender, amount, prId);
        issue.hasStaked[msg.sender] = true;
        issue.totalStake += amount;

        emit Staked(repoId, issueId, msg.sender, amount, prId);
    }

    function markSolved(
        uint256 repoId,
        uint256 issueId,
        uint256 winningIndex
    ) external {
        Issue storage issue = repos[repoId].issues[issueId];

        require(msg.sender == issue.creator, "Not creator");
        require(!issue.solved, "Already solved");
        require(
            winningIndex >= 1 && winningIndex <= issue.stakeCount,
            "Invalid index"
        );

        Stake storage winnerStake = issue.stakes[winningIndex];
        address winner = winnerStake.user;

        require(winner != address(0), "Invalid winner");

        issue.solved = true;
        issue.winner = winner;

        // Winner gets:
        // prize + their own stake
        pendingRewards[winner] += issue.prize + winnerStake.amount;

        // Process others (NO TRANSFER HERE)
        for (uint256 i = 1; i <= issue.stakeCount; i++) {
            if (i == winningIndex) continue;

            Stake storage s = issue.stakes[i];
            if (s.user == address(0)) continue;

            uint256 refund = (s.amount * REFUND_PERCENT) / 100;
            uint256 treasuryShare = s.amount - refund;

            pendingRefunds[s.user] += refund;
            treasuryBalance += treasuryShare;
        }

        emit IssueSolved(repoId, issueId, winner);
    }

    // -------------------- CLAIM FUNCTIONS --------------------

    function claimReward() external {
        uint256 amount = pendingRewards[msg.sender];
        require(amount > 0, "No rewards");

        pendingRewards[msg.sender] = 0;
        require(token.transfer(msg.sender, amount), "Transfer failed");
    }

    function claimRefund() external {
        uint256 amount = pendingRefunds[msg.sender];
        require(amount > 0, "No refunds");

        pendingRefunds[msg.sender] = 0;
        require(token.transfer(msg.sender, amount), "Transfer failed");
    }

    // -------------------- TREASURY --------------------

    function withdrawTreasury(address to, uint256 amount) external onlyOwner {
        require(amount <= treasuryBalance, "Insufficient treasury");

        treasuryBalance -= amount;
        require(token.transfer(to, amount), "Transfer failed");
    }

    // -------------------- VIEW --------------------

    function getIssue(
        uint256 repoId,
        uint256 issueId
    )
        external
        view
        returns (
            address creator,
            uint256 prize,
            bool solved,
            address winner,
            uint256 totalStake,
            uint256 stakeCount
        )
    {
        Issue storage issue = repos[repoId].issues[issueId];

        return (
            issue.creator,
            issue.prize,
            issue.solved,
            issue.winner,
            issue.totalStake,
            issue.stakeCount
        );
    }

    function getStake(
        uint256 repoId,
        uint256 issueId,
        uint256 index
    ) external view returns (address user, uint256 amount, uint256 prId) {
        Stake storage s = repos[repoId].issues[issueId].stakes[index];
        return (s.user, s.amount, s.prId);
    }
}
