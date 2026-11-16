import { parseAbi } from "viem";

export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

// Deployed Sepolia Contract Addresses
export const CONTRACT_ADDRESSES = {
  governanceToken: "0x7ce34bcf814660e06956151d20f9471d7b31ef0a" as `0x${string}`,
  priceConsumer: "0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e" as `0x${string}`,
  riskChecker: "0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e" as `0x${string}`,
  tokenSale: "0xf7744a7c13500ba72f9175ea87dea1352ccad4a0" as `0x${string}`,
  safeTreasury: "0x72f6E37A87143E6544542355B11f75B152C6f014" as `0x${string}`,
  swap: "0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b" as `0x${string}`,
};

export const TOKEN_ABI = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function mint(address to, uint256 amount)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function MINTER_ROLE() view returns (bytes32)",
  "function BURNER_ROLE() view returns (bytes32)",
  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)"
]);

export const PRICE_CONSUMER_ABI = parseAbi([
  "function getNormalizedPrice() view returns (uint256)",
  "function getLatestPriceWithChecks() view returns (int256 rawPrice, uint256 updatedAt)",
  "function maxStaleness() view returns (uint256)"
]);

export const RISK_CHECKER_ABI = parseAbi([
  "function maxDeviationBps() view returns (uint256)",
  "function calculateDeviationBps(uint256 samplePrice, uint256 referencePrice) pure returns (uint256)",
  "function inspectPriceRisk(uint256 samplePrice) view returns (uint8 status, uint256 deviationBps, uint256 referencePrice)",
  "function checkPriceRisk(uint256 samplePrice) returns (uint8 status, uint256 deviationBps, uint256 referencePrice)"
]);

export const TOKEN_SALE_ABI = parseAbi([
  "function rate() view returns (uint256)",
  "function totalEthRaised() view returns (uint256)",
  "function totalTokensSold() view returns (uint256)",
  "function treasury() view returns (address)",
  "function buyTokens(address beneficiary) payable"
]);

export const SWAP_ABI = parseAbi([
  "function token() view returns (address)",
  "function ethReserve() view returns (uint256)",
  "function tokenReserve() view returns (uint256)",
  "function FEE_NUMERATOR() view returns (uint256)",
  "function FEE_DENOMINATOR() view returns (uint256)",
  "function getAmountOut(uint256 amountIn, uint256 reserveIn, uint256 reserveOut) pure returns (uint256)",
  "function swapEthForCvg(uint256 minTokensOut) payable",
  "function swapCvgForEth(uint256 tokenAmountIn, uint256 minEthOut)",
  "function addLiquidity(uint256 tokenAmount) payable",
  "event LiquidityAdded(address indexed provider, uint256 ethAmount, uint256 tokenAmount)",
  "event Swapped(address indexed user, string direction, uint256 amountIn, uint256 amountOut)"
]);

export const SAFE_ABI = parseAbi([
  "function getOwners() view returns (address[])",
  "function getThreshold() view returns (uint256)",
  "function nonce() view returns (uint256)"
]);

