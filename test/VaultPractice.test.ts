import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("VaultPractice Contract", async () => {
  const { viem } = await network.create();

  it("Should set the deployer as owner", async () => {
    const [deployer] = await viem.getWalletClients();
    const vault = await viem.deployContract("VaultPractice");

    const owner = await vault.read.owner();
    assert.equal(owner.toLowerCase(), deployer.account.address.toLowerCase());
  });

  it("Should allow user to deposit ETH and update balance and history", async () => {
    const [deployer, user1] = await viem.getWalletClients();
    const vault = await viem.deployContract("VaultPractice");

    const depositAmount = parseEther("1"); // 1 ETH

    // user1 deposits 1 ETH
    await vault.write.deposit({
      account: user1.account,
      value: depositAmount,
    });

    // Check balance in mapping
    const balance = await vault.read.balances([user1.account.address]);
    assert.equal(balance, depositAmount);

    // Check history array of structs
    const history = await vault.read.getDepositHistory([user1.account.address]);
    assert.equal(history.length, 1);
    assert.equal(history[0].amount, depositAmount);
  });

  it("Should allow user to withdraw deposited ETH", async () => {
    const [deployer, user1] = await viem.getWalletClients();
    const vault = await viem.deployContract("VaultPractice");

    const depositAmount = parseEther("2");
    const withdrawAmount = parseEther("1");

    await vault.write.deposit({
      account: user1.account,
      value: depositAmount,
    });

    await vault.write.withdraw([withdrawAmount], {
      account: user1.account,
    });

    const remainingBalance = await vault.read.balances([user1.account.address]);
    assert.equal(remainingBalance, parseEther("1"));
  });

  it("Should revert if an unauthorized account tries to pause the vault", async () => {
    const [deployer, user1] = await viem.getWalletClients();
    const vault = await viem.deployContract("VaultPractice");

    await assert.rejects(
      async () => {
        await vault.write.setPause([true], {
          account: user1.account,
        });
      },
      (error: Error) => {
        // Assert error indicates NotOwner
        return error.message.includes("NotOwner");
      }
    );
  });

  it("Should revert if user tries to withdraw more than their balance", async () => {
    const [deployer, user1] = await viem.getWalletClients();
    const vault = await viem.deployContract("VaultPractice");

    await vault.write.deposit({
      account: user1.account,
      value: parseEther("0.5"),
    });

    await assert.rejects(
      async () => {
        await vault.write.withdraw([parseEther("1")], {
          account: user1.account,
        });
      },
      (error: Error) => {
        return error.message.includes("InsufficientBalance");
      }
    );
  });

  it("Should correctly compute pure 1% fee without modifying state", async () => {
    const vault = await viem.deployContract("VaultPractice");
    const fee = await vault.read.calculateFee([10000n]);
    assert.equal(fee, 100n);
  });
});

