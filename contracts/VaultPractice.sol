// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @title VaultPractice
 * @notice កិច្ចសន្យាឆ្លាតវៃគំរូសម្រាប់អនុវត្តជាក់ស្តែងនូវចំណុចទាំងអស់ក្នុង Phase 2
 * @dev រួមបញ្ចូល Data Types, Mappings, Structs, Modifiers, Events, Custom Errors និង payable
 */
contract VaultPractice {
    // ==========================================
    // 1. STATE VARIABLES (ផ្ទុកលើ Blockchain Storage)
    // ==========================================
    address public owner;
    bool public isPaused;

    // Struct សម្រាប់កត់ត្រាប្រវត្តិដាក់ប្រាក់
    struct DepositRecord {
        uint256 amount;
        uint256 timestamp;
    }

    // Mapping សម្រាប់រក្សាទុកសមតុល្យលុយរបស់អ្នកប្រើប្រាស់ម្នាក់ៗ (O(1) constant time)
    mapping(address => uint256) public balances;

    // Mapping ភ្ជាប់ Address ទៅកាន់ Array នៃ DepositRecord
    mapping(address => DepositRecord[]) private depositHistory;

    // ==========================================
    // 2. EVENTS (សញ្ញាដំណឹងទៅកាន់ Frontend / Explorer)
    // ==========================================
    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event PauseToggled(bool isPaused);

    // ==========================================
    // 3. CUSTOM ERRORS (សន្សំសំចៃ Gas ជាង require strings)
    // ==========================================
    error NotOwner(address caller);
    error ContractPaused();
    error InsufficientBalance(uint256 available, uint256 requested);
    error ZeroDeposit();
    error TransferFailed();

    // ==========================================
    // 4. MODIFIERS (ខែលការពារ Access Control)
    // ==========================================
    modifier onlyOwner() {
        if (msg.sender != owner) {
            revert NotOwner(msg.sender);
        }
        _;
    }

    modifier whenNotPaused() {
        if (isPaused) {
            revert ContractPaused();
        }
        _;
    }

    // ==========================================
    // 5. CONSTRUCTOR (ដំណើរការតែម្តងគត់ពេល Deploy)
    // ==========================================
    constructor() {
        owner = msg.sender; // កំណត់អ្នក Deploy ឱ្យធ្វើជាម្ចាស់ Contract ដំបូង
    }

    // ==========================================
    // 6. FUNCTIONS
    // ==========================================

    /**
     * @notice ដាក់ប្រាក់ ETH ចូលទៅក្នុង Vault
     * @dev payable អនុញ្ញាតឱ្យទទួល native ETH បាន
     */
    function deposit() external payable whenNotPaused {
        if (msg.value == 0) {
            revert ZeroDeposit();
        }

        // 1. បង្កើនសមតុល្យក្នុង mapping
        balances[msg.sender] += msg.value;

        // 2. កត់ត្រាប្រវត្តិក្នុង array នៃ struct
        depositHistory[msg.sender].push(
            DepositRecord({amount: msg.value, timestamp: block.timestamp})
        );

        // 3. បញ្ចេញ Event ដំណឹង
        emit Deposited(msg.sender, msg.value);
    }

    /**
     * @notice ដកប្រាក់ ETH ចេញពី Vault តាមសមតុល្យដែលខ្លួនមាន
     * @param amount ចំនួន ETH (គិតជា wei) ដែលចង់ដក
     */
    function withdraw(uint256 amount) external whenNotPaused {
        uint256 userBalance = balances[msg.sender];
        if (userBalance < amount) {
            revert InsufficientBalance(userBalance, amount);
        }

        // Checks-Effects-Interactions Pattern:
        // Effect: កាត់សមតុល្យជាមុនសិន ដើម្បីការពារ Reentrancy Attack
        balances[msg.sender] = userBalance - amount;

        // Interaction: ផ្ទេរ ETH ទៅកាន់ msg.sender
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) {
            revert TransferFailed();
        }

        emit Withdrawn(msg.sender, amount);
    }

    /**
     * @notice បើក ឬបិទផ្អាកប្រព័ន្ធ (សម្រាប់តែ Owner ប៉ុណ្ណោះ)
     */
    function setPause(bool _isPaused) external onlyOwner {
        isPaused = _isPaused;
        emit PauseToggled(_isPaused);
    }

    /**
     * @notice មើលប្រវត្តិដាក់ប្រាក់របស់ Address ណាមួយ (view function មិនអស់ Gas)
     */
    function getDepositHistory(
        address user
    ) external view returns (DepositRecord[] memory) {
        return depositHistory[user];
    }

    /**
     * @notice គណនាថ្លៃសេវាសាមញ្ញ 1% (pure function មិនប៉ះពាល់ state)
     */
    function calculateFee(uint256 amount) external pure returns (uint256) {
        return (amount * 100) / 10000; // 1% fee
    }
}
