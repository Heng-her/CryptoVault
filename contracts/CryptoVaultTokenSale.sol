// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface ICryptoVaultGovernanceToken is IERC20 {
    function mint(address to, uint256 amount) external;
}

/**
 * @title CryptoVaultTokenSale
 * @notice អនុញ្ញាតឱ្យអ្នកប្រើប្រាស់ទូទៅទិញកាក់ CVG ដោយប្រើ ETH តាមអត្រាកំណត់
 */
contract CryptoVaultTokenSale is ReentrancyGuard {
    // កិច្ចសន្យា Token ដែលត្រូវ Mint ជូនអ្នកទិញ
    ICryptoVaultGovernanceToken public immutable token;

    // អាសយដ្ឋានរតនាគារដែលត្រូវទទួល ETH (Safe Multisig 2-of-3)
    address payable public immutable treasury;

    // អត្រាប្តូរប្រាក់៖ 1 ETH = 1,000 CVG (Rate = 1000)
    uint256 public immutable rate;

    // ស្ថិតិសរុប
    uint256 public totalEthRaised;
    uint256 public totalTokensSold;

    // Events
    event TokensPurchased(
        address indexed buyer,
        address indexed beneficiary,
        uint256 ethAmount,
        uint256 tokenAmount
    );

    // Custom Errors សម្រាប់សន្សំសំចៃ Gas
    error ZeroEthSent();
    error ZeroAddress();
    error EthTransferFailed();

    constructor(
        address _token,
        address payable _treasury,
        uint256 _rate
    ) {
        if (_token == address(0) || _treasury == address(0)) revert ZeroAddress();
        if (_rate == 0) revert ZeroEthSent();

        token = ICryptoVaultGovernanceToken(_token);
        treasury = _treasury;
        rate = _rate;
    }

    /**
     * @notice ទិញកាក់ CVG ដោយផ្ញើ ETH មកជាមួយ
     * @param beneficiary អាសយដ្ឋានដែលត្រូវទទួលកាក់ CVG
     */
    function buyTokens(address beneficiary) public payable nonReentrant {
        if (msg.value == 0) revert ZeroEthSent();
        if (beneficiary == address(0)) revert ZeroAddress();

        uint256 ethAmount = msg.value;
        // គណនាចំនួនកាក់ CVG: (ETH * rate)
        // ឧ. 0.005 ETH * 1,000 = 5 CVG (18 decimals)
        uint256 tokenAmount = ethAmount * rate;

        // Updates State (Checks-Effects)
        totalEthRaised += ethAmount;
        totalTokensSold += tokenAmount;

        // Mint កាក់ CVG ជូនអ្នកទិញ (Interactions)
        token.mint(beneficiary, tokenAmount);

        // បញ្ជូន ETH ទៅកាន់រតនាគារ Safe Multisig
        (bool success, ) = treasury.call{value: ethAmount}("");
        if (!success) revert EthTransferFailed();

        emit TokensPurchased(msg.sender, beneficiary, ethAmount, tokenAmount);
    }

    // អនុញ្ញាតឱ្យទិញដោយផ្ញើ ETH មកកាន់កិច្ចសន្យាដោយផ្ទាល់
    receive() external payable {
        buyTokens(msg.sender);
    }
}

