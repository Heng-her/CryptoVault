// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title CryptoVaultToken
 * @notice កិច្ចសន្យា ERC-20 Token គំរូសម្រាប់ការសិក្សាក្នុង Phase 3
 * @dev ប្រើប្រាស់ OpenZeppelin Contracts v5.x ដែលជាបណ្ណាល័យស្តង់ដារសុវត្ថិភាពខ្ពស់
 * 
 * ចំណាំសុវត្ថិភាព (Security Note):
 * ការប្រើប្រាស់បណ្ណាល័យ OpenZeppelin ដែលមាន audit រួច មិនបានធ្វើឱ្យគម្រោងទាំងមូល
 * មានសុវត្ថិភាពដោយស្វ័យប្រវត្តិនោះឡើយ។ យើងត្រូវយល់ដឹងពី logic និងរបៀបដំណើរការរបស់វា។
 */
contract CryptoVaultToken is ERC20 {
    /**
     * @notice Constructor កំណត់ឈ្មោះ Symbol និងចំនួនផ្គត់ផ្គង់ដំបូង (Initial Supply)
     * @param initialSupply ចំនួន Token សរុបដែលត្រូវបង្កើត (មុនគុណ decimals)
     */
    constructor(uint256 initialSupply) ERC20("CryptoVault Token", "CVT") {
        // _mint() គឺជា internal function របស់ OpenZeppelin
        // វាបង្កើត Token និងកត់ត្រាចូលទៅក្នុង balanceOf[msg.sender]
        // 1 Token = 10^18 base units (decimals() = 18 តាមស្តង់ដារ OpenZeppelin)
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }
}

