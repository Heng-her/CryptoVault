// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @title TimelockManagedVault
 * @notice កិច្ចសន្យាគំរូសម្រាប់រៀនពីការគ្រប់គ្រងដោយ Timelock ក្នុង Phase 8
 */
contract TimelockManagedVault {
    address public timelock;
    uint256 public criticalSetting;

    event SettingUpdated(uint256 oldSetting, uint256 newSetting);

    error OnlyTimelock(address caller);

    modifier onlyTimelock() {
        if (msg.sender != timelock) {
            revert OnlyTimelock(msg.sender);
        }
        _;
    }

    constructor(address _timelock) {
        timelock = _timelock;
        criticalSetting = 0;
    }

    /**
     * @notice កែប្រែ setting រសើប (អនុញ្ញាតតែ Timelock ប៉ុណ្ណោះដែលអាចហៅបាន)
     */
    function updateCriticalSetting(uint256 newSetting) external onlyTimelock {
        uint256 oldSetting = criticalSetting;
        criticalSetting = newSetting;
        emit SettingUpdated(oldSetting, newSetting);
    }
}

