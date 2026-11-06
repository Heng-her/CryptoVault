import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { encodeFunctionData } from "viem";

describe("Smart Contract Upgrades (UUPS V1 -> V2)", async () => {
  const { viem } = await network.create();

  async function deployUpgradeFixture() {
    const [owner, attacker, user] = await viem.getWalletClients();

    // 1. Deploy Implementation V1
    const vaultV1Impl = await viem.deployContract("VaultV1");

    // 2. Encode call to initialize(owner)
    const initData = encodeFunctionData({
      abi: vaultV1Impl.abi,
      functionName: "initialize",
      args: [owner.account.address],
    });

    // 3. Deploy ERC1967 Proxy pointing to V1
    const proxy = await viem.deployContract("VaultProxy", [vaultV1Impl.address, initData]);

    // 4. Attach VaultV1 interface to the Proxy address
    const vaultV1 = await viem.getContractAt("VaultV1", proxy.address);

    return { vaultV1Impl, proxy, vaultV1, owner, attacker, user };
  }

  it("Should correctly initialize V1 state through the proxy", async () => {
    const { vaultV1, owner } = await deployUpgradeFixture();

    assert.equal(await vaultV1.read.version(), "V1");
    assert.equal(await vaultV1.read.value(), 0n);
    assert.equal((await vaultV1.read.owner()).toLowerCase(), owner.account.address.toLowerCase());

    // Update state in V1: value = 42
    await vaultV1.write.setValue([42n], {
      account: owner.account,
    });
    assert.equal(await vaultV1.read.value(), 42n);
  });

  it("Should REVERT if an unauthorized user attempts to upgrade the contract", async () => {
    const { vaultV1, attacker } = await deployUpgradeFixture();

    // Deploy Implementation V2
    const vaultV2Impl = await viem.deployContract("VaultV2");

    // Attacker attempts to call upgradeToAndCall -> MUST REVERT with OwnableUnauthorizedAccount
    await assert.rejects(
      async () => {
        await vaultV1.write.upgradeToAndCall([vaultV2Impl.address, "0x"], {
          account: attacker.account,
        });
      },
      (error: Error) => {
        return error.message.includes("OwnableUnauthorizedAccount");
      }
    );
  });

  it("Should upgrade to V2, preserve existing V1 state, and enable new V2 functions", async () => {
    const { proxy, vaultV1, owner } = await deployUpgradeFixture();

    // Set value = 100 in V1
    await vaultV1.write.setValue([100n], {
      account: owner.account,
    });
    assert.equal(await vaultV1.read.value(), 100n);

    // Deploy Implementation V2
    const vaultV2Impl = await viem.deployContract("VaultV2");

    // Encode initializeV2 call for upgrade
    const reinitData = encodeFunctionData({
      abi: vaultV2Impl.abi,
      functionName: "initializeV2",
      args: ["Initial V2 Message"],
    });

    // Owner upgrades the contract
    await vaultV1.write.upgradeToAndCall([vaultV2Impl.address, reinitData], {
      account: owner.account,
    });

    // Attach VaultV2 interface to the SAME proxy address!
    const vaultV2 = await viem.getContractAt("VaultV2", proxy.address);

    // ==========================================
    // 1. VERIFY STATE PRESERVATION
    // ==========================================
    // Proxy address MUST remain the same
    assert.equal(vaultV2.address.toLowerCase(), proxy.address.toLowerCase());
    // Existing V1 state 'value' MUST still be 100!
    assert.equal(await vaultV2.read.value(), 100n);
    // Version is now V2
    assert.equal(await vaultV2.read.version(), "V2");
    // New variable initialized properly
    assert.equal(await vaultV2.read.customMessage(), "Initial V2 Message");

    // ==========================================
    // 2. VERIFY NEW V2 FUNCTIONS
    // ==========================================
    // Call new V2 function: multiplyValue(3) -> 100 * 3 = 300
    await vaultV2.write.multiplyValue([3n], {
      account: owner.account,
    });
    assert.equal(await vaultV2.read.value(), 300n);

    // Call new V2 function: setCustomMessage
    await vaultV2.write.setCustomMessage(["Hello from Upgraded V2!"], {
      account: owner.account,
    });
    assert.equal(await vaultV2.read.customMessage(), "Hello from Upgraded V2!");
  });
});

