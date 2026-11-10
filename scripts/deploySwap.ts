import { network } from "hardhat";
import { formatEther, parseEther } from "viem";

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

  if (balance < parseEther("0.005")) {
    throw new Error("❌ សមតុល្យ Sepolia ETH តិចជាង 0.005 ETH!");
  }

  const CVG_TOKEN_ADDRESS = "0x7ce34bcf814660e06956151d20f9471d7b31ef0a";

  console.log("\n🚀 កំពុង Deploy CryptoVaultSwap (AMM Pool)...");
  const swap = await viem.deployContract("CryptoVaultSwap", [CVG_TOKEN_ADDRESS]);

  console.log(`   ✅ Swap Pool Deployed: ${swap.address}`);
  console.log(
    `   🔗 Etherscan: https://sepolia.etherscan.io/address/${swap.address}`
  );

  const token = await viem.getContractAt(
    "CryptoVaultGovernanceToken",
    CVG_TOKEN_ADDRESS
  );

  // 1. ពិនិត្យមើល MINTER_ROLE
  const minterRole = await token.read.MINTER_ROLE();
  const hasMinter = await token.read.hasRole([minterRole, deployer.account.address]);
  if (!hasMinter) {
    console.log("\n🔑 កំពុងផ្តល់ MINTER_ROLE ទៅកាន់ Deployer...");
    const grantTx = await token.write.grantRole([minterRole, deployer.account.address], {
      account: deployer.account,
    });
    await publicClient.waitForTransactionReceipt({ hash: grantTx });
    console.log("   ✅ MINTER_ROLE ត្រូវបានផ្តល់ជូន Deployer!");
  }

  // 2. Mint 100 CVG ជូន deployer សម្រាប់ដាក់ចូលក្នុង Pool (Liquidity)
  console.log("\n🪙 កំពុង Mint 100 CVG សម្រាប់ Initial Liquidity...");
  const mintTx = await token.write.mint([deployer.account.address, parseEther("100")], {
    account: deployer.account,
  });
  await publicClient.waitForTransactionReceipt({ hash: mintTx });
  console.log("   ✅ Mint 100 CVG រួចរាល់!");

  // 3. Approve Swap contract ឲ្យដក CVG
  const initialCvgLiquidity = parseEther("10"); // 10 CVG
  const initialEthLiquidity = parseEther("0.01"); // 0.01 ETH (Ratio: 1 ETH = 1,000 CVG)

  console.log(`\n🔓 កំពុង Approve ${formatEther(initialCvgLiquidity)} CVG ទៅកាន់ Swap...`);
  const approveTx = await token.write.approve([swap.address, initialCvgLiquidity], {
    account: deployer.account,
  });
  await publicClient.waitForTransactionReceipt({ hash: approveTx });
  console.log("   ✅ Approved!");

  // 4. Add Initial Liquidity: 0.01 ETH + 10 CVG
  console.log(`\n💧 កំពុងចាក់សន្ទនីយភាព (Add Liquidity): ${formatEther(initialEthLiquidity)} ETH + ${formatEther(initialCvgLiquidity)} CVG...`);
  const addLiqTx = await swap.write.addLiquidity([initialCvgLiquidity], {
    account: deployer.account,
    value: initialEthLiquidity,
  });
  await publicClient.waitForTransactionReceipt({ hash: addLiqTx });
  console.log("   ✅ បន្ថែម Liquidity ជោគជ័យ!");

  const ethRes = await swap.read.ethReserve();
  const cvgRes = await swap.read.tokenReserve();
  console.log(`   📊 Pool Reserves បច្ចុប្បន្ន: ${formatEther(ethRes)} ETH និង ${formatEther(cvgRes)} CVG`);

  console.log("\n=======================================================");
  console.log("🎉 CryptoVaultSwap ត្រូវបានដំឡើង និងចាក់ Liquidity រួចរាល់លើ Sepolia!");
  console.log(`📍 Swap Address: ${swap.address}`);
  console.log("=======================================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

