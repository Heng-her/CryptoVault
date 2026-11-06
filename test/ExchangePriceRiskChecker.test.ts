import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("Exchange Price-Risk Checks & Circuit Breaker", async () => {
  const { viem } = await network.create();

  async function deployRiskCheckerFixture() {
    const [deployer, trader, attacker] = await viem.getWalletClients();
    const testClient = await viem.getTestClient();
    const publicClient = await viem.getPublicClient();

    const decimals = 8;
    const initialPrice = 3000_00000000n; // $3,000.00 with 8 decimals
    const maxStaleness = 3600n; // 1 hour = 3600 seconds
    const maxDeviationBps = 500n; // 500 Bps = 5.00%

    // 1. Deploy Mock Aggregator
    const mockAggregator = await viem.deployContract("MockV3Aggregator", [decimals, initialPrice]);

    // 2. Deploy Price Consumer
    const priceConsumer = await viem.deployContract("ChainlinkPriceConsumer", [
      mockAggregator.address,
      maxStaleness,
    ]);

    // 3. Deploy Risk Checker
    const riskChecker = await viem.deployContract("ExchangePriceRiskChecker", [
      priceConsumer.address,
      maxDeviationBps,
    ]);

    return {
      mockAggregator,
      priceConsumer,
      riskChecker,
      deployer,
      trader,
      attacker,
      maxDeviationBps,
      testClient,
      publicClient,
    };
  }

  it("Should return SAFE (status 0) when sample price is within deviation threshold", async () => {
    const { riskChecker } = await deployRiskCheckerFixture();

    // Reference Price = $3,000. Sample Exchange Price = $3,060 (+2%)
    const samplePrice = parseEther("3060");
    const [status, deviationBps, referencePrice] = await riskChecker.read.inspectPriceRisk([samplePrice]);

    assert.equal(status, 0); // 0 = SAFE
    assert.equal(deviationBps, 200n); // 200 Bps = 2.00%
    assert.equal(referencePrice, parseEther("3000"));
  });

  it("Should return DEVIATION_EXCEEDED (status 1) and emit alert when upward price exceeds threshold", async () => {
    const { riskChecker, publicClient } = await deployRiskCheckerFixture();

    // Reference Price = $3,000. Sample Exchange Price = $3,200 (+6.66% > 5%)
    const samplePrice = parseEther("3200");

    // Check with read function first
    const [status, deviationBps] = await riskChecker.read.inspectPriceRisk([samplePrice]);
    assert.equal(status, 1); // 1 = DEVIATION_EXCEEDED
    assert.equal(deviationBps, 666n); // (200 * 10000) / 3000 = 666 Bps (6.66%)

    // Execute state transaction and check emitted event
    const hash = await riskChecker.write.checkPriceRisk([samplePrice]);
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    // Verify PriceRiskAlert event was emitted
    const alertEvents = await riskChecker.getEvents.PriceRiskAlert();
    assert.equal(alertEvents.length, 1);
    assert.equal(alertEvents[0].args.samplePrice, samplePrice);
    assert.equal(alertEvents[0].args.deviationBps, 666n);
  });

  it("Should return DEVIATION_EXCEEDED (status 1) when downward price exceeds threshold (flash crash)", async () => {
    const { riskChecker } = await deployRiskCheckerFixture();

    // Reference Price = $3,000. Sample Exchange Price = $2,700 (-10% > 5%)
    const samplePrice = parseEther("2700");
    const [status, deviationBps] = await riskChecker.read.inspectPriceRisk([samplePrice]);

    assert.equal(status, 1); // 1 = DEVIATION_EXCEEDED
    assert.equal(deviationBps, 1000n); // (300 * 10000) / 3000 = 1000 Bps (10.00%)
  });

  it("Should REVERT and act as circuit breaker when Oracle data is STALE", async () => {
    const { riskChecker, testClient } = await deployRiskCheckerFixture();

    // Simulate 3601 seconds passing (maxStaleness = 3600 seconds)
    await testClient.increaseTime({ seconds: 3601 });
    await testClient.mine({ blocks: 1 });

    const samplePrice = parseEther("3000");

    // Should revert because oracle price is stale
    await assert.rejects(
      async () => {
        await riskChecker.read.inspectPriceRisk([samplePrice]);
      },
      (error: Error) => error.message.includes("StalePrice")
    );
  });

  it("Should REVERT when Oracle price is corrupted (zero or negative)", async () => {
    const { mockAggregator, riskChecker, publicClient } = await deployRiskCheckerFixture();

    const block = await publicClient.getBlock();
    // Corrupt the oracle to return 0
    await mockAggregator.write.updateRoundData([2n, 0n, block.timestamp, 2n]);

    const samplePrice = parseEther("3000");

    await assert.rejects(
      async () => {
        await riskChecker.read.inspectPriceRisk([samplePrice]);
      },
      (error: Error) => error.message.includes("InvalidPrice")
    );
  });

  it("Should allow owner to configure maxDeviationBps and reject unauthorized changes", async () => {
    const { riskChecker, attacker } = await deployRiskCheckerFixture();

    // Verify initial threshold is 500 Bps
    const initialBps = await riskChecker.read.maxDeviationBps();
    assert.equal(initialBps, 500n);

    // Non-owner attempts to change threshold -> REVERTS
    const attackerChecker = await viem.getContractAt(
      "ExchangePriceRiskChecker",
      riskChecker.address,
      { client: { wallet: attacker } }
    );

    await assert.rejects(
      async () => {
        await attackerChecker.write.setMaxDeviationBps([800n]);
      },
      (error: Error) => error.message.includes("Unauthorized")
    );

    // Owner changes threshold to 800 Bps (8%) -> SUCCESS
    await riskChecker.write.setMaxDeviationBps([800n]);
    const updatedBps = await riskChecker.read.maxDeviationBps();
    assert.equal(updatedBps, 800n);
  });
});

