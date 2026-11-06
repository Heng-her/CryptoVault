// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { VaultV1 } from "./VaultV1.sol";

/**
 * @title VaultV2
 * @notice កិច្ចសន្យា Upgradeable Version 2 (ស្នងមរតកពី V1 ដើម្បីធានា Storage Layout)
 */
contract VaultV2 is VaultV1 {
    // ==========================================
    // STORAGE LAYOUT V2 (Append Only!)
    // Slot 0: value (ពី V1)
    // Slot 1: version (ពី V1)
    // Slot 2: customMessage (បន្ថែមថ្មីនៅខាងក្រោមបង្អស់)
    // ==========================================
    string public customMessage;

    /**
     * @notice Function reinitializer សម្រាប់ V2 ដំណើរការពេល Upgrade
     */
    function initializeV2(string calldata _initialMessage) public reinitializer(2) {
        version = "V2";
        customMessage = _initialMessage;
    }

    /**
     * @notice មុខងារថ្មីក្នុង V2: កំណត់ customMessage
     */
    function setCustomMessage(string calldata _msg) external {
        customMessage = _msg;
    }

    /**
     * @notice មុខងារថ្មីក្នុង V2: គុណតម្លៃ value
     */
    function multiplyValue(uint256 factor) external {
        value = value * factor;
    }
}

