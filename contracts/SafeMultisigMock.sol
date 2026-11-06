// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @title SafeMultisigMock
 * @notice កិច្ចសន្យា Multisig គំរូសម្រាប់ការសិក្សា និងអនុវត្តជាក់ស្តែងក្នុង Phase 5
 * @dev យកគំរូតាមយន្តការស្នូលរបស់ Safe (Owners, Threshold 2-of-3, Proposal, Confirmation, Execution & Nonce)
 * 
 * ចំណាំបច្ចេកទេស (Technical Note):
 * នេះជា Mock Contract សម្រាប់ local testing និងការសិក្សាឱ្យយល់ច្បាស់ពីយន្តការ threshold និង multi-signature។
 * នៅលើបណ្តាញ Mainnet/Sepolia ជាក់ស្តែង យើងនឹងប្រើប្រាស់ Safe Core Protocol Deployment ផ្លូវការ។
 */
contract SafeMultisigMock {
    // ==========================================
    // 1. STATE VARIABLES
    // ==========================================
    address[] public owners;
    mapping(address => bool) public isOwner;
    uint256 public threshold;
    uint256 public nonce;

    struct Transaction {
        address to;
        uint256 value;
        bytes data;
        bool executed;
        uint256 confirmationCount;
    }

    // បញ្ជីប្រតិបត្តិការទាំងអស់ដែលត្រូវបានស្នើសុំ
    Transaction[] public transactions;

    // txIndex => (owner => confirmed?)
    mapping(uint256 => mapping(address => bool)) public isConfirmed;

    // ==========================================
    // 2. EVENTS
    // ==========================================
    event TransactionSubmitted(uint256 indexed txIndex, address indexed proposer, address to, uint256 value, bytes data);
    event TransactionConfirmed(uint256 indexed txIndex, address indexed owner);
    event TransactionRevoked(uint256 indexed txIndex, address indexed owner);
    event TransactionExecuted(uint256 indexed txIndex, address indexed executor);

    // ==========================================
    // 3. CUSTOM ERRORS
    // ==========================================
    error InvalidOwnersCount();
    error InvalidThreshold();
    error NotOwner(address caller);
    error OwnerNotUnique(address owner);
    error TxDoesNotExist(uint256 txIndex);
    error TxAlreadyExecuted(uint256 txIndex);
    error TxAlreadyConfirmed(uint256 txIndex);
    error TxNotConfirmed(uint256 txIndex);
    error ThresholdNotMet(uint256 currentConfirmations, uint256 requiredThreshold);
    error TxExecutionFailed();

    // ==========================================
    // 4. MODIFIERS
    // ==========================================
    modifier onlyOwner() {
        if (!isOwner[msg.sender]) {
            revert NotOwner(msg.sender);
        }
        _;
    }

    modifier txExists(uint256 _txIndex) {
        if (_txIndex >= transactions.length) {
            revert TxDoesNotExist(_txIndex);
        }
        _;
    }

    modifier notExecuted(uint256 _txIndex) {
        if (transactions[_txIndex].executed) {
            revert TxAlreadyExecuted(_txIndex);
        }
        _;
    }

    modifier notConfirmed(uint256 _txIndex) {
        if (isConfirmed[_txIndex][msg.sender]) {
            revert TxAlreadyConfirmed(_txIndex);
        }
        _;
    }

    // ==========================================
    // 5. CONSTRUCTOR
    // ==========================================
    constructor(address[] memory _owners, uint256 _threshold) payable {
        if (_owners.length == 0) {
            revert InvalidOwnersCount();
        }
        if (_threshold == 0 || _threshold > _owners.length) {
            revert InvalidThreshold();
        }

        for (uint256 i = 0; i < _owners.length; i++) {
            address owner = _owners[i];
            if (owner == address(0)) {
                revert NotOwner(address(0));
            }
            if (isOwner[owner]) {
                revert OwnerNotUnique(owner);
            }

            isOwner[owner] = true;
            owners.push(owner);
        }

        threshold = _threshold;
    }

    // អនុញ្ញាតឱ្យ Multisig អាចទទួល Native ETH បាន
    receive() external payable {}

    // ==========================================
    // 6. CORE MULTISIG FUNCTIONS
    // ==========================================

    /**
     * @notice ជំហានទី ១ (Proposal): ស្នើសុំបង្កើតប្រតិបត្តិការថ្មី
     */
    function submitTransaction(
        address _to,
        uint256 _value,
        bytes calldata _data
    ) external onlyOwner returns (uint256 txIndex) {
        txIndex = transactions.length;

        transactions.push(
            Transaction({
                to: _to,
                value: _value,
                data: _data,
                executed: false,
                confirmationCount: 0
            })
        );

        emit TransactionSubmitted(txIndex, msg.sender, _to, _value, _data);

        // ម្ចាស់ដែលជាអ្នក Submit អាច confirm ដោយស្វ័យប្រវត្តិ
        confirmTransaction(txIndex);
    }

    /**
     * @notice ជំហានទី ២ (Confirmation): ម្ចាស់ដទៃទៀតមកចុះហត្ថលេខាយល់ព្រម
     */
    function confirmTransaction(
        uint256 _txIndex
    ) public onlyOwner txExists(_txIndex) notExecuted(_txIndex) notConfirmed(_txIndex) {
        Transaction storage transaction = transactions[_txIndex];
        transaction.confirmationCount += 1;
        isConfirmed[_txIndex][msg.sender] = true;

        emit TransactionConfirmed(_txIndex, msg.sender);
    }

    /**
     * @notice ដកហត្ថលេខាយល់ព្រមវិញ (ប្រសិនបើមិនទាន់ Execute)
     */
    function revokeConfirmation(
        uint256 _txIndex
    ) external onlyOwner txExists(_txIndex) notExecuted(_txIndex) {
        if (!isConfirmed[_txIndex][msg.sender]) {
            revert TxNotConfirmed(_txIndex);
        }

        Transaction storage transaction = transactions[_txIndex];
        transaction.confirmationCount -= 1;
        isConfirmed[_txIndex][msg.sender] = false;

        emit TransactionRevoked(_txIndex, msg.sender);
    }

    /**
     * @notice ជំហានទី ៣ (Execution): អនុវត្តប្រតិបត្តិការនៅពេលគ្រប់ចំនួន Threshold
     */
    function executeTransaction(
        uint256 _txIndex
    ) external txExists(_txIndex) notExecuted(_txIndex) {
        Transaction storage transaction = transactions[_txIndex];

        // ត្រួតពិនិត្យថាគ្រប់ចំនួន Threshold ឬនៅ
        if (transaction.confirmationCount < threshold) {
            revert ThresholdNotMet(transaction.confirmationCount, threshold);
        }

        // កំណត់ថា executed រួចរាល់មុននឹងផ្ញើ call (Checks-Effects-Interactions)
        transaction.executed = true;
        nonce += 1;

        // អនុវត្ត call ទៅកាន់ Target Contract ឬផ្ទេរប្រាក់
        (bool success, ) = transaction.to.call{value: transaction.value}(transaction.data);
        if (!success) {
            revert TxExecutionFailed();
        }

        emit TransactionExecuted(_txIndex, msg.sender);
    }

    // ==========================================
    // 7. VIEW HELPERS
    // ==========================================
    function getOwners() external view returns (address[] memory) {
        return owners;
    }

    function getTransactionCount() external view returns (uint256) {
        return transactions.length;
    }
}

