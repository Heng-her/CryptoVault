import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("CryptoVaultSwap (AMM DEX Pool)", async () => {
  const { viem } = await network.create();

  async function deployFixture() {
    const [admin, trader, lp] = await viem.getWalletClients();
    const publicClient = await viem.getPublicClient();

    // 1. Deploy Governance Token
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [
      admin.account.address,
    ]);

    // 2. Deploy Swap Contract
    const swap = await viem.deployContract("CryptoVaultSwap", [token.address]);

    // Grant MINTER_ROLE to admin
    const minterRole = await token.read.MINTER_ROLE();
    await token.write.grantRole([minterRole, admin.account.address], {
      account: admin.account,
    });

    // 3. Admin mints 2,000 CVG for initial liquidity
    await token.write.mint([admin.account.address, parseEther("2000")], {
      account: admin.account,
    });

    // 4. Admin approves Swap and adds initial liquidity: 1 ETH + 1,000 CVG
    await token.write.approve([swap.address, parseEther("1000")], {
      account: admin.account,
    });

    await swap.write.addLiquidity([parseEther("1000")], {
      account: admin.account,
      value: parseEther("1"),
    });

    return { admin, trader, lp, token, swap, publicClient };
  }

  it("Should correctly initialize pool reserves upon adding liquidity", async () => {
    const { swap } = await deployFixture();

    const ethReserve = await swap.read.ethReserve();
    const tokenReserve = await swap.read.tokenReserve();

    assert.equal(ethReserve, parseEther("1"));
    assert.equal(tokenReserve, parseEther("1000"));
  });

  it("Should calculate getAmountOut accurately with 0.3% fee", async () => {
    const { swap } = await deployFixture();

    // Pool: 1 ETH, 1000 CVG
    // Input: 0.1 ETH
    // inputWithFee = 0.1 * 997 = 99.7
    // numerator = 99.7 * 1000 = 99,700
    // denominator = 1 * 1000 + 99.7 = 1099.7
    // expected = 99,700 / 1099.7 = ~90.66 CVG
    const amountOut = await swap.read.getAmountOut([
      parseEther("0.1"),
      parseEther("1"),
      parseEther("1000"),
    ]);

    // Verify it is approximately 90.66 CVG (90.66 * 10^18)
    assert(amountOut > parseEther("90") && amountOut < parseEther("91"));
  });

  it("Should swap ETH for CVG tokens successfully", async () => {
    const { trader, token, swap } = await deployFixture();

    const cvgBalBefore = await token.read.balanceOf([trader.account.address]);
    assert.equal(cvgBalBefore, 0n);

    // Trader swaps 0.1 ETH for CVG
    const ethToSwap = parseEther("0.1");
    await swap.write.swapEthForCvg([0n], {
      account: trader.account,
      value: ethToSwap,
    });

    const cvgBalAfter = await token.read.balanceOf([trader.account.address]);
    assert(cvgBalAfter > parseEther("90"));

    // Reserves check
    const ethReserve = await swap.read.ethReserve();
    const tokenReserve = await swap.read.tokenReserve();
    assert.equal(ethReserve, parseEther("1.1"));
    assert.equal(tokenReserve, parseEther("1000") - cvgBalAfter);
  });

  it("Should revert if swapEthForCvg output is below minTokensOut (Slippage protection)", async () => {
    const { trader, swap } = await deployFixture();

    // Trader expects 100 CVG for 0.1 ETH, but pool can only give ~90.66 CVG -> must revert
    await assert.rejects(
      async () => {
        await swap.write.swapEthForCvg([parseEther("100")], {
          account: trader.account,
          value: parseEther("0.1"),
        });
      },
      (error: Error) => {
        return error.message.includes("SlippageExceeded");
      }
    );
  });

  it("Should swap CVG for ETH successfully (selling tokens back to pool)", async () => {
    const { admin, trader, token, swap, publicClient } = await deployFixture();

    // 1. Give trader 100 CVG to test selling
    await token.write.mint([trader.account.address, parseEther("100")], {
      account: admin.account,
    });

    const traderEthBefore = await publicClient.getBalance({
      address: trader.account.address,
    });

    // 2. Trader approves Swap to spend 50 CVG
    await token.write.approve([swap.address, parseEther("50")], {
      account: trader.account,
    });

    // 3. Trader swaps 50 CVG for ETH
    const hash = await swap.write.swapCvgForEth([parseEther("50"), 0n], {
      account: trader.account,
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    const gasUsed = receipt.gasUsed * receipt.effectiveGasPrice;

    const traderEthAfter = await publicClient.getBalance({
      address: trader.account.address,
    });

    // Trader received ETH (minus gas fee)
    assert(traderEthAfter + gasUsed > traderEthBefore);

    // Trader's CVG balance reduced by 50
    const cvgBal = await token.read.balanceOf([trader.account.address]);
    assert.equal(cvgBal, parseEther("50"));
  });

  it("Should revert if swapCvgForEth output is below minEthOut", async () => {
    const { admin, trader, token, swap } = await deployFixture();

    await token.write.mint([trader.account.address, parseEther("100")], {
      account: admin.account,
    });

    await token.write.approve([swap.address, parseEther("50")], {
      account: trader.account,
    });

    // Expecting 1 ETH for 50 CVG in a 1 ETH / 1000 CVG pool is impossible -> must revert
    await assert.rejects(
      async () => {
        await swap.write.swapCvgForEth([parseEther("50"), parseEther("1")], {
          account: trader.account,
        });
      },
      (error: Error) => {
        return error.message.includes("SlippageExceeded");
      }
    );
  });
});
