// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { ERC1967Proxy } from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";

/**
 * @title VaultProxy
 * @notice ERC1967 Proxy សម្រាប់ចង្អុលទៅកាន់ VaultV1 / VaultV2 និងផ្ទុក Storage
 */
contract VaultProxy is ERC1967Proxy {
    constructor(address _logic, bytes memory _data) payable ERC1967Proxy(_logic, _data) {}
}

