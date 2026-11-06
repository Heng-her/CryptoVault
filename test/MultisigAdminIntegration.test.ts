import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { encodeFunctionData, parseEther } from "viem";

describe("Multisig-Controlled Contract Administration (Integration)", async () => {
  const { viem } = await network.create();

  async function deployIntegrationFixture() {
    const [owner1, owner2, owner3, minterBot, alice] = await viem.getWalletClients();
    const owners = [owner1.account.address, owner2.account.address, owner3.account.address];
    const threshold = 2n;

    // 1. Deploy SafeMultisigMock with 2-of-3 threshold
    const multisig = await viem.deployContract("SafeMultisigMock", [owners, threshold]);

    // 2. Deploy CryptoVaultGovernanceToken with initialAdmin = multisig.address!
    const token = await viem.deployContract("CryptoVaultGovernanceToken", [multisig.address]);

    const defaultAdminRole = await token.read.DEFAULT_ADMIN_ROLE();
    const minterRole = await token.read.MINTER_ROLE();

    return {
      multisig,
      token,
      owner1,
      owner2,
      owner3,
      minterBot,
      alice,
      defaultAdminRole,
      minterRole,
    };
  }

  it("Should assign DEFAULT_ADMIN_ROLE to Multisig, and NOT to individual owners", async () => {
    const { multisig, token, owner1, owner2, defaultAdminRole } = await deployIntegrationFixture();

    // Multisig contract holds DEFAULT_ADMIN_ROLE
    const multisigIsAdmin = await token.read.hasRole([defaultAdminRole, multisig.address]);
    assert.equal(multisigIsAdmin, true);

    // Individual owners DO NOT hold DEFAULT_ADMIN_ROLE
    assert.equal(await token.read.hasRole([defaultAdminRole, owner1.account.address]), false);
    assert.equal(await token.read.hasRole([defaultAdminRole, owner2.account.address]), false);
  });

  it("Should REVERT if an individual owner calls grantRole directly on the token", async () => {
    const { token, owner1, minterBot, minterRole } = await deployIntegrationFixture();

    // Owner 1 attempts to call grantRole directly from their EOA -> MUST REVERT
    await assert.rejects(
      async () => {
        await token.write.grantRole([minterRole, minterBot.account.address], {
          account: owner1.account,
        });
      },
      (error: Error) => {
        return error.message.includes("AccessControlUnauthorizedAccount");
      }
    );
  });

  it("Should allow 2-of-3 Multisig to grant MINTER_ROLE, enabling minterBot to mint", async () => {
    const { multisig, token, owner1, owner2, minterBot, alice, minterRole } =
      await deployIntegrationFixture();

    // 1. Encode function call data: token.grantRole(minterRole, minterBot.address)
    const callData = encodeFunctionData({
      abi: token.abi,
      functionName: "grantRole",
      args: [minterRole, minterBot.account.address],
    });

    // 2. Owner 1 submits transaction to Multisig (confirmation 1/2)
    await multisig.write.submitTransaction([token.address, 0n, callData], {
      account: owner1.account,
    });

    // 3. Execution with only 1 confirmation must fail
    await assert.rejects(
      async () => {
        await multisig.write.executeTransaction([0n], {
          account: owner1.account,
        });
      },
      (error: Error) => error.message.includes("ThresholdNotMet")
    );

    // 4. Owner 2 confirms (confirmation 2/2)
    await multisig.write.confirmTransaction([0n], {
      account: owner2.account,
    });

    // 5. Execute transaction through Multisig
    await multisig.write.executeTransaction([0n], {
      account: owner2.account,
    });

    // 6. Verify that minterBot now holds MINTER_ROLE
    const isMinter = await token.read.hasRole([minterRole, minterBot.account.address]);
    assert.equal(isMinter, true);

    // 7. minterBot can now successfully mint tokens to Alice!
    const mintAmount = parseEther("5000");
    await token.write.mint([alice.account.address, mintAmount], {
      account: minterBot.account,
    });

    assert.equal(await token.read.balanceOf([alice.account.address]), mintAmount);
    assert.equal(await token.read.totalSupply(), mintAmount);
  });

  it("Should allow 2-of-3 Multisig to revoke MINTER_ROLE and remove permission", async () => {
    const { multisig, token, owner1, owner2, owner3, minterBot, alice, minterRole } =
      await deployIntegrationFixture();

    // First: Grant role to minterBot via 2-of-3
    const grantCallData = encodeFunctionData({
      abi: token.abi,
      functionName: "grantRole",
      args: [minterRole, minterBot.account.address],
    });
    await multisig.write.submitTransaction([token.address, 0n, grantCallData], {
      account: owner1.account,
    });
    await multisig.write.confirmTransaction([0n], {
      account: owner2.account,
    });
    await multisig.write.executeTransaction([0n], {
      account: owner2.account,
    });

    // Second: Propose revoking MINTER_ROLE via Multisig
    const revokeCallData = encodeFunctionData({
      abi: token.abi,
      functionName: "revokeRole",
      args: [minterRole, minterBot.account.address],
    });
    await multisig.write.submitTransaction([token.address, 0n, revokeCallData], {
      account: owner1.account,
    });
    // Owner 3 confirms (2-of-3 met)
    await multisig.write.confirmTransaction([1n], {
      account: owner3.account,
    });
    // Execute revocation
    await multisig.write.executeTransaction([1n], {
      account: owner3.account,
    });

    // Verify minterBot NO LONGER has MINTER_ROLE
    assert.equal(await token.read.hasRole([minterRole, minterBot.account.address]), false);

    // Attempting to mint now MUST REVERT
    await assert.rejects(
      async () => {
        await token.write.mint([alice.account.address, parseEther("100")], {
          account: minterBot.account,
        });
      },
      (error: Error) => error.message.includes("AccessControlUnauthorizedAccount")
    );
  });
});

