// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title CryptoVaultGovernanceToken
 * @notice កិច្ចសន្យា ERC-20 ដែលមានប្រព័ន្ធ Role-Based Access Control (RBAC) ពេញលេញសម្រាប់ Phase 4
 * @dev ប្រើប្រាស់ OpenZeppelin ERC20 និង AccessControl
 */
contract CryptoVaultGovernanceToken is ERC20, AccessControl {
    // កំណត់ Role Identifiers ជា bytes32 constant (សន្សំសំចៃ Gas បំផុត)
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");

    /**
     * @notice Constructor កំណត់ឈ្មោះ Token និងផ្តល់ DEFAULT_ADMIN_ROLE ទៅកាន់ initialAdmin
     * @param initialAdmin អាសយដ្ឋានដែលត្រូវទទួលសិទ្ធិជា Admin ដំបូង
     */
    constructor(address initialAdmin) ERC20("CryptoVault Governance", "CVG") {
        require(initialAdmin != address(0), "Admin cannot be zero address");

        // ផ្តល់សិទ្ធិ DEFAULT_ADMIN_ROLE ទៅកាន់ initialAdmin
        // (ចំណាំ៖ _grantRole គឺជា internal function សម្រាប់ initialize ក្នុង constructor)
        _grantRole(DEFAULT_ADMIN_ROLE, initialAdmin);
    }

    /**
     * @notice បោះពុម្ព Token ថ្មី (អនុញ្ញាតតែគណនីណាដែលមាន MINTER_ROLE ប៉ុណ្ណោះ)
     * @param to អាសយដ្ឋានអ្នកទទួល
     * @param amount ចំនួន Token ដែលត្រូវ Mint
     */
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }

    /**
     * @notice ដុតកម្ទេច Token ចោល (អនុញ្ញាតតែគណនីណាដែលមាន BURNER_ROLE ប៉ុណ្ណោះ)
     * @param from អាសយដ្ឋានដែលត្រូវកាត់ Token ដុតចោល
     * @param amount ចំនួន Token ដែលត្រូវ Burn
     */
    function burn(address from, uint256 amount) external onlyRole(BURNER_ROLE) {
        _burn(from, amount);
    }
}

