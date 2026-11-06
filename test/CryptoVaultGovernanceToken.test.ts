import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("CryptoVaultGovernanceToken (Role-Based Access Control)", async () => {
  const { viem } = await network.create();

  it("Should assign DEFAULT_ADMIN_ROLE to the initialAdmin upon deployment", async () => {
    const [admin] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    const defaultAdminRole = await token.read.DEFAULT_ADMIN_ROLE();
    const hasAdminRole = await token.read.hasRole([defaultAdminRole, admin.account.address]);
    assert.equal(hasAdminRole, true);
  });

  it("Should revert if an unauthorized account tries to mint tokens", async () => {
    const [admin, bob] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    // Bob does not have MINTER_ROLE -> must revert
    await assert.rejects(
      async () => {
        await token.write.mint([bob.account.address, parseEther("100")], {
          account: bob.account,
        });
      },
      (error: Error) => {
        return error.message.includes("AccessControlUnauthorizedAccount");
      }
    );
  });

  it("Should allow admin to grant MINTER_ROLE, and authorized minter can mint", async () => {
    const [admin, minterBot, alice] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    const minterRole = await token.read.MINTER_ROLE();

    // 1. Admin grants MINTER_ROLE to minterBot
    await token.write.grantRole([minterRole, minterBot.account.address], {
      account: admin.account,
    });

    const isMinter = await token.read.hasRole([minterRole, minterBot.account.address]);
    assert.equal(isMinter, true);

    // 2. MinterBot mints 1,000 CVG to Alice
    const mintAmount = parseEther("1000");
    await token.write.mint([alice.account.address, mintAmount], {
      account: minterBot.account,
    });

    // Verify Alice balance and total supply
    const aliceBalance = await token.read.balanceOf([alice.account.address]);
    assert.equal(aliceBalance, mintAmount);
    assert.equal(await token.read.totalSupply(), mintAmount);
  });

  it("Should verify that revoking MINTER_ROLE removes the minting permission", async () => {
    const [admin, minterBot, alice] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    const minterRole = await token.read.MINTER_ROLE();

    // 1. Grant role to minterBot
    await token.write.grantRole([minterRole, minterBot.account.address], {
      account: admin.account,
    });

    // 2. Revoke role from minterBot
    await token.write.revokeRole([minterRole, minterBot.account.address], {
      account: admin.account,
    });

    assert.equal(await token.read.hasRole([minterRole, minterBot.account.address]), false);

    // 3. MinterBot attempts to mint again -> Must revert!
    await assert.rejects(
      async () => {
        await token.write.mint([alice.account.address, parseEther("500")], {
          account: minterBot.account,
        });
      },
      (error: Error) => {
        return error.message.includes("AccessControlUnauthorizedAccount");
      }
    );
  });

  it("Should allow authorized burner to burn tokens", async () => {
    const [admin, minterBot, burnerBot, user] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    const minterRole = await token.read.MINTER_ROLE();
    const burnerRole = await token.read.BURNER_ROLE();

    // Grant roles
    await token.write.grantRole([minterRole, minterBot.account.address], {
      account: admin.account,
    });
    await token.write.grantRole([burnerRole, burnerBot.account.address], {
      account: admin.account,
    });

    // Mint 500 CVG to user
    await token.write.mint([user.account.address, parseEther("500")], {
      account: minterBot.account,
    });

    // BurnerBot burns 200 CVG from user
    await token.write.burn([user.account.address, parseEther("200")], {
      account: burnerBot.account,
    });

    // Balance should now be 300 CVG
    const remainingBalance = await token.read.balanceOf([user.account.address]);
    assert.equal(remainingBalance, parseEther("300"));
    assert.equal(await token.read.totalSupply(), parseEther("300"));
  });

  it("Should revert if an unauthorized account tries to grant or revoke roles", async () => {
    const [admin, attacker, bob] = await viem.getWalletClients();
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [admin.account.address]);

    const minterRole = await token.read.MINTER_ROLE();

    // Attacker tries to grant MINTER_ROLE to Bob -> must revert because attacker lacks DEFAULT_ADMIN_ROLE
    await assert.rejects(
      async () => {
        await token.write.grantRole([minterRole, bob.account.address], {
          account: attacker.account,
        });
      },
      (error: Error) => {
        return error.message.includes("AccessControlUnauthorizedAccount");
      }
    );
  });
});

