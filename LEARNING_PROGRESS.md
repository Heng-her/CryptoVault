# Blockchain Learning Lab — Learning Progress

## 1. ព័ត៌មានទូទៅ (Project Overview)

- **គម្រោង (Project)**: CryptoVault
- **គោលបំណង (Goal)**: សិក្សា និងអនុវត្តជាក់ស្តែងលើ Blockchain Development (ERC-20, Roles, Safe Multisig, Upgrades, Timelock, Chainlink Oracles)
- **បច្ចេកវិទ្យាគោល (Core Stack)**: Solidity, Hardhat 3, TypeScript, Viem, OpenZeppelin, Safe, Chainlink
- **បរិស្ថាន (Environment)**: Node.js `v22.23.4`, Git `2.56.0`, Package Manager: `pnpm` / `npm`

---

## 2. វឌ្ឍនភាពបច្ចុប្បន្ន (Current Status)

- **ដំណាក់កាលបច្ចុប្បន្ន (Current Phase)**: Phase 2 — Solidity Fundamentals
- **មេរៀនបច្ចុប្បន្ន (Current Lesson)**: Lesson 2.5 — Context (msg.sender, msg.value), Events, Custom Errors & Modifiers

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
- [ ] **Phase 2: Solidity Fundamentals** *(កំពុងដំណើរការ)*
  - [x] Lesson 2.1: Data Types (uint, int, bool, address) & State Variables
  - [x] Lesson 2.2: Functions, Visibility (public, external, internal, private) & Mutability (view, pure, payable)
  - [x] Lesson 2.3: Data Locations (storage vs memory vs calldata)
  - [x] Lesson 2.4: Data Structures (mappings, arrays, structs)
  - [ ] Lesson 2.5: Context (msg.sender, msg.value), Events, Custom Errors & Modifiers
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
