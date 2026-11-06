# Blockchain Learning Lab — Learning Progress

## 1. ព័ត៌មានទូទៅ (Project Overview)

- **គម្រោង (Project)**: CryptoVault
- **គោលបំណង (Goal)**: សិក្សា និងអនុវត្តជាក់ស្តែងលើ Blockchain Development (ERC-20, Roles, Safe Multisig, Upgrades, Timelock, Chainlink Oracles)
- **បច្ចេកវិទ្យាគោល (Core Stack)**: Solidity, Hardhat 3, TypeScript, Viem, OpenZeppelin, Safe, Chainlink
- **បរិស្ថាន (Environment)**: Node.js `v22.23.4`, Git `2.56.0`, Package Manager: `pnpm` / `npm`

---

## 2. វឌ្ឍនភាពបច្ចុប្បន្ន (Current Status)

- **ដំណាក់កាលបច្ចុប្បន្ន (Current Phase)**: Phase 7 — Smart Contract Upgrades (បានបញ្ចប់ជោគជ័យ ត្រៀមចូល Phase 8)
- **មេរៀនបច្ចុប្បន្ន (Current Lesson)**: Lesson 7.3 — Implementing V1 & V2 Upgrade with State Preservation Tests & Access Control (Completed)

---

## 3. តារាងតាមដានដំណាក់កាល (Phases Roadmap)

- [x] **Phase 0: Understand the Foundations** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 0.1: Blockchain, Blocks, Transactions, Nodes & Consensus
  - [x] Lesson 0.2: Accounts (EOA vs Contract Account), Addresses, Wallets, Keys & Signatures
  - [x] Lesson 0.3: EVM, Gas, Chain ID, Smart Contracts & ABI
  - [x] Lesson 0.4: Environments (Local vs Testnet vs Mainnet) & Phase 0 Review
- [x] **Phase 1: Prepare the Development Environment** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 1.1: Project Initialization, Package Manager & .gitignore
  - [x] Lesson 1.2: Hardhat & TypeScript Configuration
  - [x] Lesson 1.3: Minimal Contract, Compilation & Local Automated Test
- [x] **Phase 2: Solidity Fundamentals** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 2.1: Data Types (uint, int, bool, address) & State Variables
  - [x] Lesson 2.2: Functions, Visibility (public, external, internal, private) & Mutability (view, pure, payable)
  - [x] Lesson 2.3: Data Locations (storage vs memory vs calldata)
  - [x] Lesson 2.4: Data Structures (mappings, arrays, structs)
  - [x] Lesson 2.5: Context (msg.sender, msg.value), Events, Custom Errors & Modifiers
  - [x] Lesson 2.6: Comprehensive Practice Contract & Automated Tests
- [x] **Phase 3: ERC-20 Token** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 3.1: Token Foundations, Metadata (name, symbol, decimals) & Integer Arithmetic
  - [x] Lesson 3.2: Delegated Transfers & Allowances (approve, transferFrom, allowance)
  - [x] Lesson 3.3: Building with OpenZeppelin & Automated Unit Tests
- [x] **Phase 4: Token Administration and Roles** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 4.1: Role-Based Access Control (RBAC) & Principle of Least Privilege
  - [x] Lesson 4.2: Implementing AccessControl, MINTER_ROLE & BURNER_ROLE
  - [x] Lesson 4.3: Granting, Revoking Roles & Automated Authorization Tests
- [x] **Phase 5: Multisig with Safe** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 5.1: Multisignature Concepts, Owners & Threshold (2-of-3)
  - [x] Lesson 5.2: Safe Transaction Lifecycle (Proposal, Confirmations, Execution & Nonce)
  - [x] Lesson 5.3: Multisig Architecture & 2-of-3 Execution Verification
- [x] **Phase 6: Multisig-Controlled Contract Administration** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 6.1: Architecture of Multisig-Controlled Administration & Caller Permission Path
  - [x] Lesson 6.2: Hands-on Integration & Automated Tests (Multisig Governing Token Admin)
- [x] **Phase 7: Smart Contract Upgrades** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 7.1: Immutable vs Upgradeable Proxy Architecture (Proxy, Implementation & delegatecall)
  - [x] Lesson 7.2: Storage Layout, Storage Collisions & Initializers (vs Constructors)
  - [x] Lesson 7.3: Implementing V1 & V2 Upgrade with State Preservation Tests & Access Control
- [ ] **Phase 8: Timelock and Emergency Cancellation** *(បន្ទាប់)*
  - [ ] Lesson 8.1: Timelock Architecture, Delay Period & Governance Lifecycle (Propose, Schedule, Execute, Cancel)
  - [ ] Lesson 8.2: OpenZeppelin TimelockController & Roles (PROPOSER, EXECUTOR, CANCELLER)
  - [ ] Lesson 8.3: Hands-on Timelock Execution, Delay Enforcement & Emergency Cancellation Tests
- [ ] **Phase 6: Multisig-Controlled Contract Administration** (Admin role owned by Safe, Local Mock & Tests)
- [ ] **Phase 7: Smart Contract Upgrades** (Proxy patterns, Transparent/UUPS, Storage Layout, Upgrades plugin)
- [ ] **Phase 8: Timelock and Emergency Cancellation** (TimelockController, Delay, Propose/Execute/Cancel)
- [ ] **Phase 9: Chainlink Price Feeds** (AggregatorV3Interface, Decimals, Stale Data & Round Checks)
- [ ] **Phase 10: Exchange Price-Risk Exercise** (Price deviation, Circuit breaker check, Tests)
- [ ] **Phase 11: Final Review, Architecture & Documentation**

---

## 4. កំណត់ត្រាការសម្រេចចិត្តបច្ចេកទេស (Key Decisions Log)

- **2026-11-05**: ជ្រើសរើសចាប់ផ្តើមពី Phase 0 (ទ្រឹស្តីគ្រឹះ) ដោយមិនទាន់សរសេរកូដ ឬដំឡើង dependencies ដើម្បីធានាការយល់ដឹងរឹងមាំជាមុន។
- **2026-11-05**: ប្រើប្រាស់ `pnpm` ជា package manager គោល និង Node.js v22។
- **2026-11-05**: ដំឡើង Hardhat 3.21 ជាមួយ Node native test runner និង Viem (`@nomicfoundation/hardhat-toolbox-viem`)។
- **2026-11-05**: បាន compile, test, និង deploy កិច្ចសន្យាគំរូ `Counter.sol` លើ local chain ដោយជោគជ័យ។
- **2026-11-06**: បង្កើតកិច្ចសន្យា `VaultPractice.sol` និង Unit Tests ចំនួន ៦ ផ្ទៀងផ្ទាត់លើ Data Types, Mappings, Structs, Modifiers, Events, Custom Errors, Payable និង Security Checks (Checks-Effects-Interactions) ដោយជោគជ័យ ១០០%។
- **2026-11-06**: ដំឡើង `@openzeppelin/contracts` v5.6.1 និងបង្កើតកិច្ចសន្យា `CryptoVaultToken.sol` ព្រមទាំង automated tests ផ្ទៀងផ្ទាត់ metadata, direct transfer, delegated transfer (approve/transferFrom) និង expected reverts ដោយជោគជ័យ ១០០%។
- **2026-11-06**: បង្កើតកិច្ចសន្យា `CryptoVaultGovernanceToken.sol` ដោយប្រើ OpenZeppelin `AccessControl` និង `ERC20`។ សរសេរ automated unit tests ចំនួន ៦ ផ្ទៀងផ្ទាត់លើ admin assignment, unauthorized mint revert, role granting, role revocation verification, burning និង unauthorized role management ដោយជោគជ័យ ១០០% (Pass ២០/២០ tests ក្នុងគម្រោង)។
- **2026-11-06**: បង្កើតកិច្ចសន្យា `SafeMultisigMock.sol` និង Unit Tests ចំនួន ៦ ផ្ទៀងផ្ទាត់លើ 2-of-3 threshold, proposal, single confirmation rejection (ThresholdNotMet), dual-confirmation successful execution, replay attack protection (TxAlreadyExecuted) និង non-owner rejection ដោយជោគជ័យ ១០០% (Pass ២៦/២៦ tests ក្នុងគម្រោង)។
- **2026-11-06**: បង្កើត Integration Test Suite `MultisigAdminIntegration.test.ts` ផ្ទៀងផ្ទាត់លើការភ្ជាប់ Safe Multisig (2-of-3) ទៅគ្រប់គ្រង `DEFAULT_ADMIN_ROLE` លើ `CryptoVaultGovernanceToken`។ ផ្ទៀងផ្ទាត់ថា Owner ម្នាក់ឯងមិនអាច grantRole ដោយផ្ទាល់បានទេ, ការ grantRole ត្រូវឆ្លងកាត់ការអនុម័ត 2-of-3 ទើប minterBot អាច Mint បាន, និងការ revokeRole តាមរយៈ Multisig បានជោគជ័យ ១០០% (Pass ៣០/៣០ tests ក្នុងគម្រោង)។
- **2026-11-06**: ដំឡើង `@openzeppelin/contracts-upgradeable` v5.6.1 និងបង្កើតកិច្ចសន្យា `VaultV1.sol`, `VaultV2.sol`, និង `VaultProxy.sol` (UUPS pattern)។ សរសេរ automated unit tests ចំនួន ៣ ផ្ទៀងផ្ទាត់លើ initialization, unauthorized upgrade revert, state preservation (value = 100 នៅរក្សាដដែលលើ proxy address ដើម), និង new functionality execution ដោយជោគជ័យ ១០០% (Pass ៣៣/៣៣ tests ក្នុងគម្រោង)។
  - [ ] Lesson 2.4: Data Structures (mappings, arrays, structs)
  - [ ] Lesson 2.5: Context (msg.sender, msg.value), Events, Custom Errors & Modifiers
  - [ ] Lesson 2.6: Comprehensive Practice Contract & Automated Tests
- [ ] **Phase 3: ERC-20 Token** (OpenZeppelin ERC-20, Supply, Decimals, Balances, Allowances)
- [ ] **Phase 4: Token Administration and Roles** (AccessControl, DEFAULT_ADMIN_ROLE, MINTER_ROLE, BURNER_ROLE)
- [ ] **Phase 5: Multisig with Safe** (Owners, Threshold 2-of-3, Proposal, Confirmation, Execution)
- [ ] **Phase 6: Multisig-Controlled Contract Administration** (Admin role owned by Safe, Local Mock & Tests)
- [ ] **Phase 7: Smart Contract Upgrades** (Proxy patterns, Transparent/UUPS, Storage Layout, Upgrades plugin)
- [ ] **Phase 8: Timelock and Emergency Cancellation** (TimelockController, Delay, Propose/Execute/Cancel)
- [ ] **Phase 9: Chainlink Price Feeds** (AggregatorV3Interface, Decimals, Stale Data & Round Checks)
- [ ] **Phase 10: Exchange Price-Risk Exercise** (Price deviation, Circuit breaker check, Tests)
- [ ] **Phase 11: Final Review, Architecture & Documentation**

---

## 4. កំណត់ត្រាការសម្រេចចិត្តបច្ចេកទេស (Key Decisions Log)

- **2026-11-05**: ជ្រើសរើសចាប់ផ្តើមពី Phase 0 (ទ្រឹស្តីគ្រឹះ) ដោយមិនទាន់សរសេរកូដ ឬដំឡើង dependencies ដើម្បីធានាការយល់ដឹងរឹងមាំជាមុន។
- **2026-11-05**: ប្រើប្រាស់ `pnpm` ជា package manager គោល និង Node.js v22។
- **2026-11-05**: ដំឡើង Hardhat 3.21 ជាមួយ Node native test runner និង Viem (`@nomicfoundation/hardhat-toolbox-viem`)។
- **2026-11-05**: បាន compile, test, និង deploy កិច្ចសន្យាគំរូ `Counter.sol` លើ local chain ដោយជោគជ័យ។
