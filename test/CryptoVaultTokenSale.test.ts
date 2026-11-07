import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("CryptoVaultTokenSale (Buy CVG with ETH)", async () => {
  const { viem } = await network.create();

  async function deployFixture() {
    const [admin, buyer, treasury] = await viem.getWalletClients();
    const publicClient = await viem.getPublicClient();

    // 1. Deploy Governance Token
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [
      admin.account.address,
    ]);

    // 2. Deploy TokenSale with rate = 1000 (1 ETH = 1,000 CVG)
    const rate = 1000n;
    const tokenSale = await viem.deployContract("CryptoVaultTokenSale", [
      token.address,
      treasury.account.address,
      rate,
    ]);

    // 3. Admin grants MINTER_ROLE to TokenSale contract
    const minterRole = await token.read.MINTER_ROLE();
    await token.write.grantRole([minterRole, tokenSale.address], {
      account: admin.account,
    });

    return { admin, buyer, treasury, token, tokenSale, rate, publicClient };
  }

  it("Should correctly initialize token, treasury, and rate", async () => {
    const { token, tokenSale, treasury, rate } = await deployFixture();

    assert.equal(
      (await tokenSale.read.token()).toLowerCase(),
      token.address.toLowerCase()
    );
    assert.equal(
      (await tokenSale.read.treasury()).toLowerCase(),
      treasury.account.address.toLowerCase()
    );
    assert.equal(await tokenSale.read.rate(), rate);
  });

  it("Should allow a buyer to purchase CVG tokens with ETH", async () => {
    const { buyer, treasury, token, tokenSale, publicClient } =
      await deployFixture();

    const treasuryBalBefore = await publicClient.getBalance({
      address: treasury.account.address,
    });

    // Buyer sends 0.01 ETH to buyTokens
    const ethToSend = parseEther("0.01");
    await tokenSale.write.buyTokens([buyer.account.address], {
      account: buyer.account,
      value: ethToSend,
    });

    // 0.01 ETH * 1,000 = 10 CVG
    const expectedTokens = parseEther("10");
    const buyerBalance = await token.read.balanceOf([buyer.account.address]);
    assert.equal(buyerBalance, expectedTokens);

    // Treasury received the 0.01 ETH
    const treasuryBalAfter = await publicClient.getBalance({
      address: treasury.account.address,
    });
    assert.equal(treasuryBalAfter - treasuryBalBefore, ethToSend);

    // Stats updated
    assert.equal(await tokenSale.read.totalEthRaised(), ethToSend);
    assert.equal(await tokenSale.read.totalTokensSold(), expectedTokens);
  });

  it("Should allow purchase via direct transfer to receive()", async () => {
    const { buyer, token, tokenSale } = await deployFixture();

    const ethToSend = parseEther("0.005"); // 0.005 ETH = 5 CVG
    await buyer.sendTransaction({
      to: tokenSale.address,
      value: ethToSend,
    });

    const expectedTokens = parseEther("5");
    const buyerBalance = await token.read.balanceOf([buyer.account.address]);
    assert.equal(buyerBalance, expectedTokens);
  });

  it("Should revert if buyer sends 0 ETH", async () => {
    const { buyer, tokenSale } = await deployFixture();

    await assert.rejects(
      async () => {
        await tokenSale.write.buyTokens([buyer.account.address], {
          account: buyer.account,
          value: 0n,
        });
      },
      (error: Error) => {
        return error.message.includes("ZeroEthSent");
      }
    );
  });

  it("Should revert if TokenSale lacks MINTER_ROLE", async () => {
    const [admin, buyer, treasury] = await viem.getWalletClients();

    const token = await viem.deployContract("CryptoVaultGovernanceToken", [
      admin.account.address,
    ]);

    // TokenSale deployed without grantRole
    const tokenSale = await viem.deployContract("CryptoVaultTokenSale", [
      token.address,
      treasury.account.address,
      1000n,
    ]);

    await assert.rejects(
      async () => {
        await tokenSale.write.buyTokens([buyer.account.address], {
          account: buyer.account,
          value: parseEther("0.01"),
        });
      },
      (error: Error) => {
        return error.message.includes("AccessControlUnauthorizedAccount");
      }
    );
  });
});

