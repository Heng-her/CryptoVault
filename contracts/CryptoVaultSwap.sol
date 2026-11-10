// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CryptoVaultSwap
 * @notice Automated Market Maker (AMM) Constant Product Pool (x * y = k) សម្រាប់ដោះដូរ ETH ↔ CVG
 */
contract CryptoVaultSwap is ReentrancyGuard {
    IERC20 public immutable token; // CVG Token
    address public immutable owner;

    uint256 public ethReserve;
    uint256 public tokenReserve;

    // កម្រៃជើងសារជួញដូរ 0.3% (30 / 10000 = 0.3%) ដូច Uniswap V2
    uint256 public constant FEE_NUMERATOR = 997;
    uint256 public constant FEE_DENOMINATOR = 1000;

    event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 tokenAmount);
    event Swapped(address indexed user, string direction, uint256 amountIn, uint256 amountOut);

    error ZeroAmount();
    error InsufficientLiquidity();
    error SlippageExceeded();
    error EthTransferFailed();

    constructor(address _token) {
        token = IERC20(_token);
        owner = msg.sender;
    }

    /**
     * @notice បង្កើត ឬបន្ថែមទុនចូលក្នុង Pool (ETH + CVG)
     */
    function addLiquidity(uint256 tokenAmount) external payable nonReentrant {
        if (msg.value == 0 || tokenAmount == 0) revert ZeroAmount();

        // ផ្ទេរ CVG ពីអ្នកផ្តល់ទុនចូលមកកាន់កិច្ចសន្យា
        bool success = token.transferFrom(msg.sender, address(this), tokenAmount);
        require(success, "Token transfer failed");

        ethReserve += msg.value;
        tokenReserve += tokenAmount;

        emit LiquidityAdded(msg.sender, msg.value, tokenAmount);
    }

    /**
     * @notice គណនាចំនួនកាក់ដែលនឹងទទួលបានតាមរូបមន្ត x * y = k (ដកកម្រៃជើងសារ 0.3%)
     */
    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) public pure returns (uint256) {
        if (amountIn == 0) revert ZeroAmount();
        if (reserveIn == 0 || reserveOut == 0) revert InsufficientLiquidity();

        uint256 amountInWithFee = amountIn * FEE_NUMERATOR;
        uint256 numerator = amountInWithFee * reserveOut;
        uint256 denominator = (reserveIn * FEE_DENOMINATOR) + amountInWithFee;

        return numerator / denominator;
    }

    /**
     * @notice ដោះដូរ ETH ➔ CVG (ទិញកាក់)
     * @param minTokensOut ចំនួន CVG អប្បបរមាដែលព្រមទទួល (ការពារ Slippage)
     */
    function swapEthForCvg(uint256 minTokensOut) external payable nonReentrant {
        if (msg.value == 0) revert ZeroAmount();

        uint256 tokensOut = getAmountOut(msg.value, ethReserve, tokenReserve);
        if (tokensOut < minTokensOut) revert SlippageExceeded();

        ethReserve += msg.value;
        tokenReserve -= tokensOut;

        bool success = token.transfer(msg.sender, tokensOut);
        require(success, "Token transfer failed");

        emit Swapped(msg.sender, "ETH_TO_CVG", msg.value, tokensOut);
    }

    /**
     * @notice ដោះដូរ CVG ➔ ETH (លក់កាក់)
     * @param tokenAmountIn ចំនួនកាក់ CVG ដែលត្រូវលក់
     * @param minEthOut ចំនួន ETH អប្បបរមាដែលព្រមទទួល (ការពារ Slippage)
     */
    function swapCvgForEth(uint256 tokenAmountIn, uint256 minEthOut) external nonReentrant {
        if (tokenAmountIn == 0) revert ZeroAmount();

        uint256 ethOut = getAmountOut(tokenAmountIn, tokenReserve, ethReserve);
        if (ethOut < minEthOut) revert SlippageExceeded();

        // ផ្ទេរ CVG ពីអ្នកលក់ចូល Pool
        bool success = token.transferFrom(msg.sender, address(this), tokenAmountIn);
        require(success, "Token transfer failed");

        tokenReserve += tokenAmountIn;
        ethReserve -= ethOut;

        // បញ្ជូន ETH ទៅកាន់អ្នកលក់
        (bool sent, ) = msg.sender.call{value: ethOut}("");
        if (!sent) revert EthTransferFailed();

        emit Swapped(msg.sender, "CVG_TO_ETH", tokenAmountIn, ethOut);
    }
}

