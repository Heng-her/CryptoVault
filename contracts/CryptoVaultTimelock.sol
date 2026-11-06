// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { TimelockController } from "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title CryptoVaultTimelock
 * @notice កិច្ចសន្យា Timelock Controller ដោយប្រើប្រាស់ OpenZeppelin Governance
 */
contract CryptoVaultTimelock is TimelockController {
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}

