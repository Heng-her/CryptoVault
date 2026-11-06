import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("SafeMultisigMock (2-of-3 Multisig)", async () => {
  const { viem } = await network.create();

  async function deployFixture() {
    const [owner1, owner2, owner3, nonOwner, recipient] = await viem.getWalletClients();
    const owners = [owner1.account.address, owner2.account.address, owner3.account.address];
    const threshold = 2n;

    const multisig = await viem.deployContract("SafeMultisigMock", [owners, threshold], {
      value: parseEther("10"), // ផ្តល់ 10 ETH ចូល Multisig ដើម្បីធ្វើតេស្ត
    });

    return { multisig, owner1, owner2, owner3, nonOwner, recipient, threshold };
  }

  it("Should correctly initialize owners and 2-of-3 threshold", async () => {
    const { multisig, owner1, owner2, owner3, threshold } = await deployFixture();

    const contractOwners = await multisig.read.getOwners();
    assert.equal(contractOwners.length, 3);
    assert.equal(contractOwners[0].toLowerCase(), owner1.account.address.toLowerCase());
    assert.equal(contractOwners[1].toLowerCase(), owner2.account.address.toLowerCase());
    assert.equal(contractOwners[2].toLowerCase(), owner3.account.address.toLowerCase());

    assert.equal(await multisig.read.threshold(), threshold);
    assert.equal(await multisig.read.isOwner([owner1.account.address]), true);
    assert.equal(await multisig.read.isOwner([owner2.account.address]), true);
    assert.equal(await multisig.read.isOwner([owner3.account.address]), true);
  });

  it("Should allow Owner 1 to submit a harmless transaction (auto-confirms 1/2)", async () => {
    const { multisig, owner1, recipient } = await deployFixture();

    const transferAmount = parseEther("1");
    // Owner 1 proposes a transaction to send 1 ETH to recipient
    await multisig.write.submitTransaction([recipient.account.address, transferAmount, "0x"], {
      account: owner1.account,
    });

    const txCount = await multisig.read.getTransactionCount();
    assert.equal(txCount, 1n);

    const tx = await multisig.read.transactions([0n]);
    assert.equal(tx[0].toLowerCase(), recipient.account.address.toLowerCase()); // to
    assert.equal(tx[1], transferAmount); // value
    assert.equal(tx[3], false); // executed: false
    assert.equal(tx[4], 1n); // confirmationCount: 1
  });

  it("Should REVERT if execution is attempted with only 1 confirmation (ThresholdNotMet)", async () => {
    const { multisig, owner1, recipient } = await deployFixture();

    // Owner 1 submits transaction (1 confirmation)
    await multisig.write.submitTransaction([recipient.account.address, parseEther("1"), "0x"], {
      account: owner1.account,
    });

    // Attempt to execute with only 1/2 confirmation -> MUST REVERT
    await assert.rejects(
      async () => {
        await multisig.write.executeTransaction([0n], {
          account: owner1.account,
        });
      },
      (error: Error) => {
        return error.message.includes("ThresholdNotMet");
      }
    );
  });

  it("Should execute successfully when 2 owners confirm (2-of-3 met)", async () => {
    const { multisig, owner1, owner2, recipient } = await deployFixture();

    const transferAmount = parseEther("2");

    // 1. Owner 1 submits (confirmation 1/2)
    await multisig.write.submitTransaction([recipient.account.address, transferAmount, "0x"], {
      account: owner1.account,
    });

    // 2. Owner 2 confirms (confirmation 2/2)
    await multisig.write.confirmTransaction([0n], {
      account: owner2.account,
    });

    const txBefore = await multisig.read.transactions([0n]);
    assert.equal(txBefore[4], 2n); // confirmationCount is now 2

    // 3. Execute transaction
    await multisig.write.executeTransaction([0n], {
      account: owner2.account,
    });

    // Verify execution status and nonce
    const txAfter = await multisig.read.transactions([0n]);
    assert.equal(txAfter[3], true); // executed: true
    assert.equal(await multisig.read.nonce(), 1n);
  });

  it("Should prevent replaying an already executed transaction", async () => {
    const { multisig, owner1, owner2, recipient } = await deployFixture();

    await multisig.write.submitTransaction([recipient.account.address, parseEther("1"), "0x"], {
      account: owner1.account,
    });
    await multisig.write.confirmTransaction([0n], {
      account: owner2.account,
    });

    // First execution succeeds
    await multisig.write.executeTransaction([0n], {
      account: owner1.account,
    });

    // Second execution MUST REVERT with TxAlreadyExecuted
    await assert.rejects(
      async () => {
        await multisig.write.executeTransaction([0n], {
          account: owner1.account,
        });
      },
      (error: Error) => {
        return error.message.includes("TxAlreadyExecuted");
      }
    );
  });

  it("Should revert if a non-owner attempts to submit or confirm a transaction", async () => {
    const { multisig, nonOwner, recipient } = await deployFixture();

    // Non-owner tries to submit transaction
    await assert.rejects(
      async () => {
        await multisig.write.submitTransaction([recipient.account.address, parseEther("1"), "0x"], {
          account: nonOwner.account,
        });
      },
      (error: Error) => {
        return error.message.includes("NotOwner");
      }
    );
  });
});

