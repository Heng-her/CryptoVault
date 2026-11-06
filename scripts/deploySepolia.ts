import { network } from "hardhat";
import { formatEther } from "viem";

/**
 * Script សម្រាប់ Deploy កិច្ចសន្យាទៅកាន់ Ethereum Sepolia Public Testnet
 * 
 * លក្ខខណ្ឌសុវត្ថិភាព (Security Safeguards):
 * 1. ផ្ទៀងផ្ទាត់ Chain ID ថាជា Sepolia (11155111) ជានិច្ច ដើម្បីការពារការ deploy ច្រឡំទៅ Mainnet
 * 2. ប្រើប្រាស់ Feed Address ផ្លូវការរបស់ Chainlink Sepolia ETH/USD (0x694AA1769357215DE4FAC081bf1f309aDC325306)
 * 3. មិនបង្ហាញ ឬ print private keys ក្នុង console logs ឡើយ
 */
async function main() {
  console.log("🌐 កំពុងភ្ជាប់ទៅកាន់បណ្តាញ Network...");
  const { viem } = await network.create();

  const publicClient = await viem.getPublicClient();
  const chainId = await publicClient.getChainId();

  console.log(`📡 បណ្តាញបច្ចុប្បន្ន Chain ID: ${chainId}`);

  // 1. បញ្ជាក់សុវត្ថិភាពថាពិតជា Sepolia Testnet (Chain ID: 11155111)
  if (chainId !== 11155111) {
    throw new Error(
      `❌ បដិសេធការ Deploy! Script នេះសម្រាប់តែ Sepolia Testnet (Chain ID 11155111) ប៉ុណ្ណោះ។ បណ្តាញបច្ចុប្បន្នគឺ: ${chainId}`
    );
  }

  const walletClients = await viem.getWalletClients();
  if (walletClients.length === 0) {
    throw new Error(
      "❌ មិនមាន Account សម្រាប់ Deploy ឡើយ! សូមពិនិត្យមើល SEPOLIA_PRIVATE_KEY ក្នុងឯកសារ .env របស់អ្នក។"
    );
  }

  const deployer = walletClients[0];
  const balance = await publicClient.getBalance({ address: deployer.account.address });

  console.log(`👤 Deployer Account: ${deployer.account.address}`);
  console.log(`💰 សមតុល្យ Sepolia ETH: ${formatEther(balance)} ETH`);

  if (balance === 0n) {
    throw new Error(
      "❌ សមតុល្យ Sepolia ETH គឺ 0! សូមស្នើសុំ Test ETH ដោយឥតគិតថ្លៃពី Sepolia Faucet ជាមុនសិន។"
    );
  }

  console.log("\n🚀 ចាប់ផ្តើម Deploy កិច្ចសន្យា...");

  // ២. Deploy CryptoVaultGovernanceToken
  console.log("1️⃣  កំពុង Deploy CryptoVaultGovernanceToken...");
  const token = await viem.deployContract("CryptoVaultGovernanceToken", [deployer.account.address]);
  console.log(`   ✅ Token Deployed: ${token.address}`);
  console.log(`   🔗 Etherscan: https://sepolia.etherscan.io/address/${token.address}`);

  // ៣. Deploy ChainlinkPriceConsumer ជាមួយ Sepolia ETH/USD Feed ផ្លូវការ
  const SEPOLIA_ETH_USD_FEED = "0x694AA1769357215DE4FAC081bf1f309aDC325306";
  const MAX_STALENESS = 3600n; // 1 ម៉ោង

  console.log("\n2️⃣  កំពុង Deploy ChainlinkPriceConsumer (ភ្ជាប់ជាមួយ Sepolia ETH/USD Feed)...");
  const consumer = await viem.deployContract("ChainlinkPriceConsumer", [
    SEPOLIA_ETH_USD_FEED,
    MAX_STALENESS,
  ]);
  console.log(`   ✅ PriceConsumer Deployed: ${consumer.address}`);
  console.log(`   🔗 Etherscan: https://sepolia.etherscan.io/address/${consumer.address}`);

  // ៤. Deploy ExchangePriceRiskChecker
  const MAX_DEVIATION_BPS = 500n; // 5.00%
  console.log("\n3️⃣  កំពុង Deploy ExchangePriceRiskChecker (Threshold: 5%)...");
  const riskChecker = await viem.deployContract("ExchangePriceRiskChecker", [
    consumer.address,
    MAX_DEVIATION_BPS,
  ]);
  console.log(`   ✅ RiskChecker Deployed: ${riskChecker.address}`);
  console.log(`   🔗 Etherscan: https://sepolia.etherscan.io/address/${riskChecker.address}`);

  console.log("\n=======================================================");
  console.log("🎉 រាល់កិច្ចសន្យាត្រូវបាន Deploy ទៅកាន់ Sepolia Testnet ដោយជោគជ័យ!");
  console.log("=======================================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

