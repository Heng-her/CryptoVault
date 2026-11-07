import { network } from "hardhat";
import { formatEther } from "viem";

async function main() {
  console.log("🌐 កំពុងភ្ជាប់ទៅកាន់បណ្តាញ Sepolia Testnet...");
  const { viem } = await network.create();

  const publicClient = await viem.getPublicClient();
  const chainId = await publicClient.getChainId();

  console.log(`📡 បណ្តាញបច្ចុប្បន្ន Chain ID: ${chainId}`);

  if (chainId !== 11155111) {
    throw new Error(
      `❌ បដិសេធការ Deploy! Script នេះសម្រាប់តែ Sepolia Testnet (Chain ID 11155111) ប៉ុណ្ណោះ។`
    );
  }

  const walletClients = await viem.getWalletClients();
  if (walletClients.length === 0) {
    throw new Error("❌ មិនមាន Account សម្រាប់ Deploy ឡើយ! សូមពិនិត្យ .env");
  }

  const deployer = walletClients[0];
  const balance = await publicClient.getBalance({
    address: deployer.account.address,
  });

  console.log(`👤 Deployer Account: ${deployer.account.address}`);
  console.log(`💰 សមតុល្យ Sepolia ETH: ${formatEther(balance)} ETH`);

  if (balance === 0n) {
    throw new Error("❌ សមតុល្យ Sepolia ETH គឺ 0!");
  }

  // អាសយដ្ឋានផ្លូវការលើ Sepolia
  const CVG_TOKEN_ADDRESS = "0x7ce34bcf814660e06956151d20f9471d7b31ef0a";
  const SAFE_TREASURY_ADDRESS = "0x72f6E37A87143E6544542355B11f75B152C6f014";
  const RATE = 1000n; // 1 ETH = 1,000 CVG

  console.log("\n🚀 កំពុង Deploy CryptoVaultTokenSale...");
  const tokenSale = await viem.deployContract("CryptoVaultTokenSale", [
    CVG_TOKEN_ADDRESS,
    SAFE_TREASURY_ADDRESS,
    RATE,
  ]);

  console.log(`   ✅ TokenSale Deployed: ${tokenSale.address}`);
  console.log(
    `   🔗 Etherscan: https://sepolia.etherscan.io/address/${tokenSale.address}`
  );

  // ផ្តល់ MINTER_ROLE ទៅកាន់ TokenSale Contract
  console.log("\n🔑 កំពុងផ្តល់ MINTER_ROLE ទៅកាន់ TokenSale Contract...");
  const token = await viem.getContractAt(
    "CryptoVaultGovernanceToken",
    CVG_TOKEN_ADDRESS
  );

  const minterRole = await token.read.MINTER_ROLE();
  const grantTx = await token.write.grantRole([minterRole, tokenSale.address], {
    account: deployer.account,
  });

  console.log(`   ⏳ Transaction submitted: ${grantTx}`);
  await publicClient.waitForTransactionReceipt({ hash: grantTx });
  console.log(
    `   ✅ MINTER_ROLE ត្រូវបានផ្តល់ជូន TokenSale (${tokenSale.address}) ដោយជោគជ័យ!`
  );

  console.log("\n=======================================================");
  console.log("🎉 CryptoVaultTokenSale ត្រូវបានដំឡើងពេញលេញលើ Sepolia!");
  console.log("=======================================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

