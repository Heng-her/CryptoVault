import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { encodeFunctionData, zeroHash } from "viem";

describe("Timelock and Emergency Cancellation", async () => {
  const { viem } = await network.create();

  async function deployTimelockFixture() {
    const [admin, proposer, executor, attacker, canceller] = await viem.getWalletClients();
    const testClient = await viem.getTestClient();

    const minDelay = 172800n; // 2 days = 48 hours = 172,800 seconds
    const proposers = [proposer.account.address];
    const executors = [executor.account.address];

    // 1. Deploy TimelockController
    const timelock = await viem.deployContract("CryptoVaultTimelock", [
      minDelay,
      proposers,
      executors,
      admin.account.address,
    ]);

    // Grant CANCELLER_ROLE to canceller
    const cancellerRole = await timelock.read.CANCELLER_ROLE();
    await timelock.write.grantRole([cancellerRole, canceller.account.address], {
      account: admin.account,
    });

    // 2. Deploy Target Contract governed by the Timelock
    const managedVault = await viem.deployContract("TimelockManagedVault", [timelock.address]);

    return {
      timelock,
      managedVault,
      admin,
      proposer,
      executor,
      canceller,
      attacker,
      minDelay,
      testClient,
    };
  }

  it("Should assign correct roles and minimum delay upon deployment", async () => {
    const { timelock, proposer, executor, minDelay } = await deployTimelockFixture();

    assert.equal(await timelock.read.getMinDelay(), minDelay);

    const proposerRole = await timelock.read.PROPOSER_ROLE();
    const executorRole = await timelock.read.EXECUTOR_ROLE();

    assert.equal(await timelock.read.hasRole([proposerRole, proposer.account.address]), true);
    assert.equal(await timelock.read.hasRole([executorRole, executor.account.address]), true);
  });

  it("Should REVERT if an unauthorized user attempts to schedule an operation", async () => {
    const { timelock, managedVault, attacker, minDelay } = await deployUpgradeFixtureOrTarget();

    const callData = encodeFunctionData({
      abi: managedVault.abi,
      functionName: "updateCriticalSetting",
      args: [999n],
    });

    // Attacker does NOT have PROPOSER_ROLE -> MUST REVERT
    await assert.rejects(
      async () => {
        await timelock.write.schedule(
          [managedVault.address, 0n, callData, zeroHash, zeroHash, minDelay],
          { account: attacker.account }
        );
      },
      (error: Error) => error.message.includes("AccessControlUnauthorizedAccount")
    );
  });

  async function deployUpgradeFixtureOrTarget() {
    return deployTimelockFixture();
  }

  it("Should REVERT if execution is attempted BEFORE the delay expires", async () => {
    const { timelock, managedVault, proposer, executor, minDelay } = await deployTimelockFixture();

    const callData = encodeFunctionData({
      abi: managedVault.abi,
      functionName: "updateCriticalSetting",
      args: [500n],
    });

    // 1. Proposer schedules the operation
    await timelock.write.schedule(
      [managedVault.address, 0n, callData, zeroHash, zeroHash, minDelay],
      { account: proposer.account }
    );

    // 2. Attempt to execute immediately (before 172,800 seconds) -> MUST REVERT
    await assert.rejects(
      async () => {
        await timelock.write.execute(
          [managedVault.address, 0n, callData, zeroHash, zeroHash],
          { account: executor.account }
        );
      },
      (error: Error) => error.message.includes("TimelockUnexpectedOperationState")
    );
  });

  it("Should execute successfully AFTER the delay has elapsed", async () => {
    const { timelock, managedVault, proposer, executor, minDelay, testClient } =
      await deployTimelockFixture();

    const targetValue = 777n;
    const callData = encodeFunctionData({
      abi: managedVault.abi,
      functionName: "updateCriticalSetting",
      args: [targetValue],
    });

    // 1. Schedule operation
    await timelock.write.schedule(
      [managedVault.address, 0n, callData, zeroHash, zeroHash, minDelay],
      { account: proposer.account }
    );

    // 2. Advance time past the minimum delay (172,801 seconds)
    await testClient.increaseTime({ seconds: Number(minDelay) + 10 });
    await testClient.mine({ blocks: 1 });

    // 3. Execute after delay -> SUCCESS!
    await timelock.write.execute([managedVault.address, 0n, callData, zeroHash, zeroHash], {
      account: executor.account,
    });

    // Verify setting is updated in the managed vault
    assert.equal(await managedVault.read.criticalSetting(), targetValue);
  });

  it("Should allow CANCELLER to abort a scheduled operation before execution", async () => {
    const { timelock, managedVault, proposer, executor, canceller, minDelay, testClient } =
      await deployTimelockFixture();

    const salt = "0x0000000000000000000000000000000000000000000000000000000000000001";
    const callData = encodeFunctionData({
      abi: managedVault.abi,
      functionName: "updateCriticalSetting",
      args: [12345n],
    });

    // 1. Proposer schedules the operation
    await timelock.write.schedule(
      [managedVault.address, 0n, callData, zeroHash, salt, minDelay],
      { account: proposer.account }
    );

    // Compute operation ID
    const operationId = await timelock.read.hashOperation([
      managedVault.address,
      0n,
      callData,
      zeroHash,
      salt,
    ]);

    // 2. Emergency: Canceller aborts the operation before execution
    await timelock.write.cancel([operationId], {
      account: canceller.account,
    });

    // 3. Advance time past delay
    await testClient.increaseTime({ seconds: Number(minDelay) + 10 });
    await testClient.mine({ blocks: 1 });

    // 4. Attempting to execute cancelled operation -> MUST REVERT!
    await assert.rejects(
      async () => {
        await timelock.write.execute([managedVault.address, 0n, callData, zeroHash, salt], {
          account: executor.account,
        });
      },
      (error: Error) => error.message.includes("TimelockUnexpectedOperationState")
    );

    // Setting remains 0
    assert.equal(await managedVault.read.criticalSetting(), 0n);
  });

  it("Should REVERT if an unauthorized user attempts to cancel an operation", async () => {
    const { timelock, managedVault, proposer, attacker, minDelay } = await deployTimelockFixture();

    const callData = encodeFunctionData({
      abi: managedVault.abi,
      functionName: "updateCriticalSetting",
      args: [100n],
    });

    await timelock.write.schedule(
      [managedVault.address, 0n, callData, zeroHash, zeroHash, minDelay],
      { account: proposer.account }
    );

    const operationId = await timelock.read.hashOperation([
      managedVault.address,
      0n,
      callData,
      zeroHash,
      zeroHash,
    ]);

    // Attacker does NOT have CANCELLER_ROLE -> MUST REVERT
    await assert.rejects(
      async () => {
        await timelock.write.cancel([operationId], {
          account: attacker.account,
        });
      },
      (error: Error) => error.message.includes("AccessControlUnauthorizedAccount")
    );
  });
});

