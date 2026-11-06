import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("CryptoVaultToken (ERC-20)", async () => {
  const { viem } = await network.create();
  const initialSupplyTokens = 1_000_000n;
  const initialSupplyWei = parseEther("1000000"); // 1,000,000 * 10^18

  it("Should have correct metadata (name, symbol, decimals, totalSupply)", async () => {
    const [deployer] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultToken", [initialSupplyTokens]);

    assert.equal(await token.read.name(), "CryptoVault Token");
    assert.equal(await token.read.symbol(), "CVT");
    assert.equal(await token.read.decimals(), 18);
    assert.equal(await token.read.totalSupply(), initialSupplyWei);

    // Deployer should hold the full initial supply
    const deployerBalance = await token.read.balanceOf([deployer.account.address]);
    assert.equal(deployerBalance, initialSupplyWei);
  });

  it("Should transfer tokens between accounts successfully", async () => {
    const [deployer, alice] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultToken", [initialSupplyTokens]);

    const transferAmount = parseEther("500");

    // Deployer transfers 500 CVT to Alice
    await token.write.transfer([alice.account.address, transferAmount]);

    // Verify balances
    const aliceBalance = await token.read.balanceOf([alice.account.address]);
    assert.equal(aliceBalance, transferAmount);

    const deployerBalance = await token.read.balanceOf([deployer.account.address]);
    assert.equal(deployerBalance, initialSupplyWei - transferAmount);
  });

  it("Should fail if sender does not have enough balance", async () => {
    const [deployer, alice, bob] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultToken", [initialSupplyTokens]);

    // Alice currently has 0 tokens, tries to transfer 10 tokens to Bob
    await assert.rejects(
      async () => {
        await token.write.transfer([bob.account.address, parseEther("10")], {
          account: alice.account,
        });
      },
      (error: Error) => {
        // OpenZeppelin v5 uses custom error ERC20InsufficientBalance
        return error.message.includes("ERC20InsufficientBalance");
      }
    );
  });

  it("Should approve and execute delegated transferFrom correctly", async () => {
    const [deployer, alice, bob] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultToken", [initialSupplyTokens]);

    // 1. Give Alice 1,000 CVT
    await token.write.transfer([alice.account.address, parseEther("1000")]);

    // 2. Alice approves Bob to spend 400 CVT
    const approvedAmount = parseEther("400");
    await token.write.approve([bob.account.address, approvedAmount], {
      account: alice.account,
    });

    // Check allowance
    const allowance = await token.read.allowance([alice.account.address, bob.account.address]);
    assert.equal(allowance, approvedAmount);

    // 3. Bob uses transferFrom to send 150 CVT from Alice to Deployer
    const spendAmount = parseEther("150");
    await token.write.transferFrom([alice.account.address, deployer.account.address, spendAmount], {
      account: bob.account,
    });

    // Alice balance should now be 1000 - 150 = 850
    assert.equal(await token.read.balanceOf([alice.account.address]), parseEther("850"));

    // Remaining allowance for Bob should now be 400 - 150 = 250
    const remainingAllowance = await token.read.allowance([alice.account.address, bob.account.address]);
    assert.equal(remainingAllowance, parseEther("250"));
  });

  it("Should fail transferFrom if amount exceeds allowance", async () => {
    const [deployer, alice, bob] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultToken", [initialSupplyTokens]);

    // Alice has 1,000 CVT
    await token.write.transfer([alice.account.address, parseEther("1000")]);

    // Alice approves Bob for 100 CVT only
    await token.write.approve([bob.account.address, parseEther("100")], {
      account: alice.account,
    });

    // Bob tries to transfer 101 CVT from Alice -> Must revert
    await assert.rejects(
      async () => {
        await token.write.transferFrom([alice.account.address, bob.account.address, parseEther("101")], {
          account: bob.account,
        });
      },
      (error: Error) => {
        // OpenZeppelin v5 uses custom error ERC20InsufficientAllowance
        return error.message.includes("ERC20InsufficientAllowance");
      }
    );
  });
});

