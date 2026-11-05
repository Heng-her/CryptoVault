import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

describe("Counter Contract", async () => {
  const { viem } = await network.create();

  it("Should start with count = 0", async () => {
    const counter = await viem.deployContract("Counter");
    const initialCount = await counter.read.count();
    assert.equal(initialCount, 0n);
  });

  it("Should increment count by 1", async () => {
    const counter = await viem.deployContract("Counter");
    await counter.write.increment();
    const newCount = await counter.read.count();
    assert.equal(newCount, 1n);
  });

  it("Should set count to a custom value", async () => {
    const counter = await viem.deployContract("Counter");
    await counter.write.setCount([42n]);
    const customCount = await counter.read.count();
    assert.equal(customCount, 42n);
  });
});
