// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { Initializable } from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import { UUPSUpgradeable } from "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import { OwnableUpgradeable } from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

/**
 * @title VaultV1
 * @notice កិច្ចសន្យា Upgradeable Version 1 (UUPS Pattern)
 */
contract VaultV1 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    // ==========================================
    // STORAGE LAYOUT V1 (Slot 0, Slot 1)
    // ==========================================
    uint256 public value;
    string public version;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        // បិទ initialize លើ implementation contract ដោយផ្ទាល់ដើម្បីសុវត្ថិភាព
        _disableInitializers();
    }

    /**
     * @notice Function initialize សម្រាប់ដំណើរការលើ Proxy Storage តែម្តងគត់
     */
    function initialize(address initialOwner) public initializer {
        __Ownable_init(initialOwner);

        value = 0;
        version = "V1";
    }

    function setValue(uint256 _value) external {
        value = _value;
    }

    /**
     * @notice កំណត់សិទ្ធិ Upgrade: មានតែ Owner ប៉ុណ្ណោះដែលអាច Upgrade បាន
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
}
