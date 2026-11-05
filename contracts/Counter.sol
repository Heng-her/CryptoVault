// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @title Counter
 * @notice កិច្ចសន្យាឆ្លាតវៃគំរូសាមញ្ញសម្រាប់រៀនពីការ Compile, Deploy និង Testing ក្នុង Phase 1
 */
contract Counter {
    // State variable រក្សាទុកតម្លៃលេខនៅលើ Blockchain Storage
    uint256 public count;

    // Event សម្រាប់បញ្ចេញដំណឹង (Log) នៅពេលមានការកើនឡើងតម្លៃ count
    event CountIncremented(uint256 newCount);

    /**
     * @notice Function បង្កើនតម្លៃ count ម្តង ១
     */
    function increment() external {
        count += 1;
        emit CountIncremented(count);
    }

    /**
     * @notice Function កំណត់តម្លៃ count ថ្មីផ្ទាល់
     * @param newCount តម្លៃលេខថ្មី
     */
    function setCount(uint256 newCount) external {
        count = newCount;
    }
}
