import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("Chainlink Price Feeds & Safe Oracle Consumption", async () => {
  const { viem } = await network.create();

  async function deployOracleFixture() {
    const testClient = await viem.getTestClient();
    const publicClient = await viem.getPublicClient();

    const decimals = 8;
    const initialPrice = 3000_00000000n; // $3,000.00 with 8 decimals
    const maxStaleness = 3600n; // 1 hour = 3600 seconds

    // 1. Deploy Mock Chainlink Aggregator
    const mockAggregator = await viem.deployContract("MockV3Aggregator", [decimals, initialPrice]);

    // 2. Deploy Consumer with 1 hour max staleness
    const consumer = await viem.deployContract("ChainlinkPriceConsumer", [
      mockAggregator.address,
      maxStaleness,
    ]);

    return { mockAggregator, consumer, decimals, initialPrice, maxStaleness, testClient, publicClient };
  }

  it("Should correctly read and normalize valid ETH/USD price to 18 decimals", async () => {
    const { consumer } = await deployOracleFixture();

    const [rawPrice] = await consumer.read.getLatestPriceWithChecks();
    assert.equal(rawPrice, 3000_00000000n);

    // Normalized to 18 decimals -> 3000 * 10^18 (parseEther("3000"))
    const normalizedPrice = await consumer.read.getNormalizedPrice();
    assert.equal(normalizedPrice, parseEther("3000"));
  });

  it("Should REVERT if the price reported by oracle is ZERO", async () => {
    const { mockAggregator, consumer, publicClient } = await deployOracleFixture();

    const block = await publicClient.getBlock();
    // Update mock oracle answer to 0
    await mockAggregator.write.updateRoundData([1n, 0n, block.timestamp, 1n]);

    await assert.rejects(
      async () => {
        await consumer.read.getLatestPriceWithChecks();
      },
      (error: Error) => error.message.includes("InvalidPrice")
    );
  });

  it("Should REVERT if the price reported by oracle is NEGATIVE", async () => {
    const { mockAggregator, consumer, publicClient } = await deployOracleFixture();

    const block = await publicClient.getBlock();
    // Update mock oracle answer to -100
    await mockAggregator.write.updateRoundData([1n, -100n, block.timestamp, 1n]);

    await assert.rejects(
      async () => {
        await consumer.read.getLatestPriceWithChecks();
      },
      (error: Error) => error.message.includes("InvalidPrice")
    );
  });

  it("Should REVERT if oracle data is STALE (older than maxStaleness)", async () => {
    const { mockAggregator, consumer, publicClient, maxStaleness } = await deployOracleFixture();

    const block = await publicClient.getBlock();
    // Set updatedAt to 2 hours ago (7200 seconds older than block.timestamp)
    const staleTimestamp = block.timestamp - (maxStaleness + 3600n);
    await mockAggregator.write.updateRoundData([1n, 3000_00000000n, staleTimestamp, 1n]);

    await assert.rejects(
      async () => {
        await consumer.read.getLatestPriceWithChecks();
      },
      (error: Error) => error.message.includes("StalePrice")
    );
  });

  it("Should REVERT if round is incomplete (updatedAt == 0)", async () => {
    const { mockAggregator, consumer } = await deployOracleFixture();

    await mockAggregator.write.updateRoundData([1n, 3000_00000000n, 0n, 1n]);

    await assert.rejects(
      async () => {
        await consumer.read.getLatestPriceWithChecks();
      },
      (error: Error) => error.message.includes("IncompleteRound")
    );
  });

  it("Should REVERT if round answeredInRound < roundId (Stale Round)", async () => {
    const { mockAggregator, consumer, publicClient } = await deployOracleFixture();

    const block = await publicClient.getBlock();
    // roundId is 5, but answeredInRound is only 4
    await mockAggregator.write.updateRoundData([5n, 3000_00000000n, block.timestamp, 4n]);

    await assert.rejects(
      async () => {
        await consumer.read.getLatestPriceWithChecks();
      },
      (error: Error) => error.message.includes("StaleRound")
    );
  });
});

