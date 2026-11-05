import { network } from "hardhat";

async function main() {
  const { viem } = await network.create();
  console.log("🚀 កំពុង Deploy Counter contract ទៅកាន់ Local Network...");

  const counter = await viem.deployContract("Counter");
  console.log(`✅ Counter ត្រូវបាន Deploy ដោយជោគជ័យទៅកាន់ Address: ${counter.address}`);

  const initialCount = await counter.read.count();
  console.log(`📊 តម្លៃ count ដំបូង: ${initialCount}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

