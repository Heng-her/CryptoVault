# Blockchain Learning Lab — Learning Progress

## 1. ព័ត៌មានទូទៅ (Project Overview)

- **គម្រោង (Project)**: CryptoVault
- **គោលបំណង (Goal)**: សិក្សា និងអនុវត្តជាក់ស្តែងលើ Blockchain Development (ERC-20, Roles, Safe Multisig, Upgrades, Timelock, Chainlink Oracles, Price Risk & Circuit Breakers)
- **បច្ចេកវិទ្យាគោល (Core Stack)**: Solidity 0.8.28, Hardhat 3.21, TypeScript, Viem, OpenZeppelin v5, Safe, Chainlink
- **បរិស្ថាន (Environment)**: Node.js `v22.23.4`, Git `2.56.0`, Package Manager: `pnpm`

---

## 2. វឌ្ឍនភាពបច្ចុប្បន្ន (Current Status)

- **ដំណាក់កាលបច្ចុប្បន្ន (Current Phase)**: Phase 15 — Token Sale & Treasury (Buy CVG with ETH) *(បានបញ្ចប់ជោគជ័យ ១០០%)*
- **ស្ថានភាពគម្រោង (Overall Status)**: **កម្មវិធីសិក្សា, CI/CD Automation, Testnet Deployments, Contract Verifications, Real Safe Multisig និង Token Sale (Buy with ETH) ត្រូវបានបញ្ចប់ពេញលេញ ១០០%!**
- **តេស្តសរុប (Total Automated Tests)**: **56 passing tests** (11 test suites, 0 failures)
- **Live Demo Frontend**: [https://app.hengcrypten.online/](https://app.hengcrypten.online/)
- **Live Safe Multisig (2-of-3)**: [`0x72f6E37A87143E6544542355B11f75B152C6f014`](https://sepolia.etherscan.io/address/0x72f6E37A87143E6544542355B11f75B152C6f014)
- **Token Sale Contract**: [`0xf7744a7c13500ba72f9175ea87dea1352ccad4a0`](https://sepolia.etherscan.io/address/0xf7744a7c13500ba72f9175ea87dea1352ccad4a0)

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
- [x] **Phase 8: Timelock and Emergency Cancellation** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 8.1: Timelock Architecture, Delay Periods & Governance Lifecycle
  - [x] Lesson 8.2: Hands-on Timelock Execution, Delay Enforcement & Emergency Cancellation Tests
- [x] **Phase 9: Chainlink Price Feeds** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 9.1: The Oracle Problem & Decentralized Oracle Networks (DON)
  - [x] Lesson 9.2: AggregatorV3Interface & Safe Oracle Consumption (Decimals, Stale Data & Round Checks)
  - [x] Lesson 9.3: Mock Chainlink Aggregator, Price Consumer Implementation & Automated Unit Tests
- [x] **Phase 10: Exchange Price-Risk Exercise** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 10.1: Reference Price vs Traded Price, Percentage Deviation & Circuit-Breaker Theory
  - [x] Lesson 10.2: Implementing ExchangePriceRiskChecker & Circuit-Breaker Demonstration
  - [x] Lesson 10.3: Automated Risk Tests (Normal, Deviation Exceeded, Stale & Invalid Cases)
- [x] **Phase 11: Final Review, Architecture & Documentation** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 11.1: System Architecture Diagram, Contracts & Roles Documentation
  - [x] Lesson 11.2: Complete Test Suite Verification (51 Passing Tests) & Demonstration Checklist
  - [x] Lesson 11.3: Security Analysis, Known Limitations & Final Comprehensive Knowledge Review
- [x] **Phase 12: Continuous Integration & Deployment (CI/CD)** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 12.1: GitHub Actions CI Pipeline Setup (`.github/workflows/ci.yml`)
  - [x] Lesson 12.2: Cloudflare Pages / Workers Web3 Frontend Deployment (`https://cryptovault.crypten.workers.dev/`)
- [x] **Phase 13: Block Explorer Contract Verification** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 13.1: Decentralized & Open-Source Verification (Sourcify & Blockscout)
- [x] **Phase 14: Real Safe Multisig on Ethereum Sepolia Testnet** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 14.1: Deploy Real Safe Account on Sepolia (`0x72f6E37A87143E6544542355B11f75B152C6f014`)
  - [x] Lesson 14.2: Execute Safe Multisig Transaction Lifecycle (Proposal & On-Chain Execution Tx: `0xfff3b51a...`)
- [x] **Phase 15: Token Sale & Treasury (Buy CVG with ETH)** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 15.1: CryptoVaultTokenSale Implementation & Automated Tests (56/56 tests passing)
  - [x] Lesson 15.2: Sepolia Testnet Deployment (`0xf7744a...`) & Safe Multisig Treasury Integration
  - [x] Lesson 15.3: Web3 Frontend "Buy CVG with ETH" Interface (Live on app.hengcrypten.online)
- [x] **Phase 16: DEX AMM Swap Pool (Two-Way Trading ETH ↔ CVG)** _(បានបញ្ចប់ជោគជ័យ)_
  - [x] Lesson 16.1: Constant Product $(x \cdot y = k)$ AMM Pool Smart Contract (`CryptoVaultSwap.sol`) ជាមួយ 0.3% Fee
  - [x] Lesson 16.2: Automated Unit Tests សម្រាប់ Reserves, Fee calculation, Slippage protection និង Swaps (62/62 Tests Passing)
  - [x] Lesson 16.3: Sepolia Testnet Deployment (`0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b`) និងការចាក់ទុនដំបូង (Initial Liquidity: 0.01 ETH + 10 CVG)
  - [x] Lesson 16.4: Interactive Web3 DEX UI Component (`SwapCard.vue`) ជាមួយទ្វេទិស (ETH ➔ CVG និង CVG ➔ ETH), Real-time Quotes, Slippage Protection និង ERC-20 Approval flow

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
- **2026-11-06**: បង្កើតកិច្ចសន្យា `CryptoVaultTimelock.sol` (OpenZeppelin TimelockController) និង `TimelockManagedVault.sol`។ សរសេរ automated unit tests ចំនួន ៦ ផ្ទៀងផ្ទាត់លើ unauthorized schedule revert, premature execution revert (TimelockUnexpectedOperationState), successful execution after delay (EVM time travel ២ ថ្ងៃ), emergency cancellation ដោយ CANCELLER_ROLE, និង unauthorized cancel revert ដោយជោគជ័យ ១០០% (Pass ៣៩/៣៩ tests ក្នុងគម្រោង)។
- **2026-11-06**: បង្កើតកិច្ចសន្យា `MockV3Aggregator.sol` និង `ChainlinkPriceConsumer.sol` ដោយបំពាក់ការការពារ 4-point security check (zero/negative price, incomplete round, stale price, stale round) និង Decimal Normalization (8 ទៅ 18 decimals)។ ផ្ទៀងផ្ទាត់អាសយដ្ឋានផ្លូវការ Sepolia ETH/USD (`0x694AA1769357215DE4FAC081bf1f309aDC325306`) និងសរសេរ automated unit tests ចំនួន ៦ បានជោគជ័យ ១០០% (Pass ៤៥/៤៥ tests ក្នុងគម្រោង)។
- **2026-11-06**: បង្កើតកិច្ចសន្យា `ExchangePriceRiskChecker.sol` និង Unit Tests ចំនួន ៦ ផ្ទៀងផ្ទាត់លើ Safe condition (within 5% threshold), Upward/Downward deviation alert (PriceRiskAlert), Circuit-breaker rejection on Stale Oracle, Rejection on Invalid/Corrupt Oracle data, និង Admin configurable threshold ដោយជោគជ័យ ១០០% (Pass ៥១/៥១ tests ក្នុងគម្រោង)។
- **2026-11-06**: បញ្ចប់ Phase 11 (Final Review, Architecture & Documentation) ដោយរៀបចំ System Architecture Mermaid Diagram, តារាងកិច្ចសន្យា និងតួនាទី, សៀវភៅណែនាំដំឡើង និងតេស្ត, ការវិភាគហានិភ័យសុវត្ថិភាពក្នុង README.md និងផ្ទៀងផ្ទាត់រាល់ automated tests ទាំងអស់ ៥១/៥១ pass ១០០%។
- **2026-11-06**: **Public Testnet Deployment (Ethereum Sepolia)** ជោគជ័យ ១០០%៖
  - Deployer: `0x1b6605Cfc71BF5E85C27C0C248FC8511b285fe91`
  - `CryptoVaultGovernanceToken` (CVG): [`0x7ce34bcf814660e06956151d20f9471d7b31ef0a`](https://sepolia.etherscan.io/address/0x7ce34bcf814660e06956151d20f9471d7b31ef0a)
  - `ChainlinkPriceConsumer` (Sepolia ETH/USD): [`0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e`](https://sepolia.etherscan.io/address/0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e)
  - `ExchangePriceRiskChecker` (Threshold 5%): [`0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e`](https://sepolia.etherscan.io/address/0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e)
  - ផ្ទៀងផ្ទាត់ On-Chain រួចរាល់: Live Chainlink ETH/USD on Sepolia = ~$2,234.84 USD!
- **2026-11-06**: **បង្កើត Web3 Frontend (Vue 3 + Vite + TypeScript + Viem)** ដោយជោគជ័យ ១០០%៖
  - ថតគម្រោង: `frontend/`
  - មុខងារ: MetaMask Wallet Connect (Auto-switch Sepolia), CVG Token Dashboard & Live Minting, Live Chainlink Sepolia Price Feed (4-point checks) និង Interactive Price-Risk Circuit Breaker Simulator។
  - Production build ជោគជ័យ (`dist/` output រួចរាល់សម្រាប់ Cloudflare Pages)។
- **2026-11-07**: បង្កើត GitHub Actions CI Pipeline (`.github/workflows/ci.yml`) ដោយកំណត់ Ubuntu runner ជាមួយ Node.js 22 និង pnpm 10 សម្រាប់ automate compile, 51 automated unit/integration tests, និង frontend build លើរាល់ push/pull_request ទៅកាន់ main branch។
- **2026-11-07**: បន្ថែម `pnpm-workspace.yaml` ដើម្បីកំណត់ Monorepo ឱ្យ pnpm install ទាំង root និង frontend packages ស្វ័យប្រវត្តិ ដោះស្រាយបញ្ហា `vue-tsc: not found` លើ Cloud CI។ បង្កើត `wrangler.json` កំណត់ static assets ទៅកាន់ `./frontend/dist` ជាមួយ SPA routing (`single-page-application`) សម្រាប់ការ deploy លើ Cloudflare Workers & Pages។
- **2026-11-07**: **Deploy Web3 Frontend ទៅកាន់ Cloudflare ដោយជោគជ័យ ១០០%**៖ Live URL ផ្លូវការ: [https://cryptovault.crypten.workers.dev/](https://cryptovault.crypten.workers.dev/) អាចភ្ជាប់ MetaMask លើ Sepolia Testnet, Mint CVG Governance Token, មើលតម្លៃ Live Chainlink ETH/USD និងធ្វើតេស្ត Price-Risk Circuit Breaker បានយ៉ាងរលូន។
- **2026-11-07**: ផ្ទៀងផ្ទាត់ Smart Contracts ទាំង ៣ ដោយជោគជ័យ ១០០% លើ **Blockscout** និង **Sourcify** (Ethereum Foundation Open Verification Repository) បង្ហាញ Solidity Source Code, ABI និង interactive Read/Write functions ជាសាធារណៈ។
- **2026-11-07**: **បង្កើត Real Safe Multisig Wallet ដោយជោគជ័យលើ Ethereum Sepolia Testnet** នៅអាសយដ្ឋាន [`0x72f6E37A87143E6544542355B11f75B152C6f014`](https://sepolia.etherscan.io/address/0x72f6E37A87143E6544542355B11f75B152C6f014) ជាមួយ Owners ចំនួន ៣។ ដំណើរការប្រតិបត្តិការដំបូងតាម Safe Proxy ដោយជោគជ័យ ១០០% (Tx: [`0xfff3b51a0de812330920030f7650ef953b0bdafe09a0bc615ee5f98f5f9c2ec8`](https://sepolia.etherscan.io/tx/0xfff3b51a0de812330920030f7650ef953b0bdafe09a0bc615ee5f98f5f9c2ec8))។
- **2026-11-07**: ធ្វើបច្ចុប្បន្នភាព Threshold នៃ Safe Multisig ពី 1 ទៅជា **2-of-3** ដោយជោគជ័យ ១០០% លើ Sepolia Testnet (Tx: [`0x7c9bfb07d8af1e05a7d9a5bf80b8d26322831ee3cdefabc7d7a36b1fd90874d6`](https://sepolia.etherscan.io/tx/0x7c9bfb07d8af1e05a7d9a5bf80b8d26322831ee3cdefabc7d7a36b1fd90874d6))។ ពេលនេះ Safe ត្រូវបានការពារដោយស្ថាបត្យកម្ម Multi-Signature យ៉ាងតឹងរ៉ឹងបំផុត ដោយទាមទារការចុះហត្ថលេខាយ៉ាងតិច ២ នាក់ មុននឹងប្រតិបត្តិការអាច Execute បាន។
- **2026-11-07**: អនុវត្ត និងផ្ទៀងផ្ទាត់ដោយជោគជ័យ ១០០% នូវ **Full 2-of-3 Multisig Approval & Execution Lifecycle លើ Ethereum Sepolia**៖ Account Test 3 ស្នើបង្កើត Transaction (1st Signature) ➔ រង់ចាំការអនុម័ត (Queue) ➔ Owner 1 ផ្តល់ការយល់ព្រម (2nd Signature) និង Execute ចូល Sepolia Blockchain (Current Safe Nonce = 4)។
- **2026-11-07**: បង្កើត និង Deploy កិច្ចសន្យា `CryptoVaultTokenSale.sol` ទៅកាន់ Ethereum Sepolia ([`0xf7744a7c13500ba72f9175ea87dea1352ccad4a0`](https://sepolia.etherscan.io/address/0xf7744a7c13500ba72f9175ea87dea1352ccad4a0)) ភ្ជាប់ `MINTER_ROLE` និង Safe Multisig Treasury (1 ETH = 1,000 CVG)។ បន្ថែមផ្ទាំងទិញកាក់ "Buy CVG with ETH" លើ Web3 UI ផ្តល់លទ្ធភាពឱ្យអ្នកប្រើប្រាស់ទូទៅទិញកាក់ CVG ដោយផ្ទាល់។ Unit tests កើនឡើងដល់ ៥៦/៥៦ Tests Pass ១០០%។
- **2026-11-10**: បង្កើត និង Deploy កិច្ចសន្យា **`CryptoVaultSwap.sol`** (DEX AMM Constant Product $x \cdot y = k$ Pool) ទៅកាន់ Ethereum Sepolia ([`0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b`](https://sepolia.etherscan.io/address/0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b)) ជាមួយ 0.3% LP fee (`FEE_NUMERATOR = 997`)។ បានចាក់ទុនដំបូង (Initial Liquidity) ចំនួន `0.01 ETH + 10 CVG`។ សរសេរ Automated Unit Tests ចំនួន ៦ បន្ថែមទៀត ធានាសុវត្ថិភាពពី Slippage និង Reentrancy (សរុប ៦២/៦២ Tests Pass ១០០%)។ បង្កើតផ្ទាំង Web3 DEX Swap UI លើ Frontend (`SwapCard.vue`) ដែលអនុញ្ញាតឱ្យអ្នកប្រើប្រាស់អាចដោះដូរទ្វេទិស (ទិញ CVG ឬលក់ CVG យក ETH មកវិញ) ដោយរលូន និងសុវត្ថិភាព។
- **2026-11-10**: ផ្លាស់ប្តូរ និងរៀបចំ Frontend Styling ដោយលុប `style.css` ចាស់ចេញ ហើយជំនួសដោយ **Tailwind CSS v4** (`@tailwindcss/vite` + `tailwindcss@^4.3.5`) ជាមួយ `main.css`។
- **2026-11-10**: បានលុបរាល់ Custom CSS (`<style scoped>`) ទាំងអស់ចេញពីគ្រប់ Vue Components (App, SwapCard, TokenCard, OraclePriceCard, RiskCheckerCard, Common, Layout, Wallet, Owners, Transactions, DashboardLayout) និងជំនួសដោយ Pure **Tailwind CSS utility classes** ១០០%។ កូដស្អាត គ្មាន style tag សល់ឡើយ ព្រមទាំង Build និង 62 Tests Pass ១០០%។
- **2026-11-11**: រៀបចំ Frontend UI ថ្មីទាំងស្រុងឱ្យមានភាពសាមញ្ញ ស្អាត និងងាយមើល (**Clean Light Mode**) ដោយដំឡើង `vue-router` (`v5.5.0`) និង `@lucide/vue` (`v1.71.0`) បែងចែកជា ៥ ទំព័រច្បាស់លាស់ (`/` Overview, `/token` Token & Sale, `/swap` DEX Swap, `/oracle` Oracle & Risk, `/treasury` Safe Multisig & Contracts) ជាមួយ Left Sidebar (`AppSidebar.vue`) និង Top Header (`AppHeader.vue`)។ បានប្រើ **GSAP** (`gsap`) សម្រាប់ Route transitions, Staggered card entrance, Animated counters (`useAnimatedCounter`), Swap switch rotation និង Deviation bar animation។ លុប mockup components ដែលមិនប្រើចេញ ហើយផ្ទៀងផ្ទាត់ Build ជោគជ័យ ១០០%។
- **2026-11-16**: **ប្តូរភាសា Frontend Web3 App ទាំងមូលទៅជា English ស្តង់ដារ (100% English UI)** ដោយបានកែសម្រួល ១៨ ឯកសារក្នុង `frontend/src/` (Router, Pages, Components, Helpers) ដើម្បីឱ្យផ្ទាំង dApp ក្លាយជា International Professional Web3 Application។
- **2026-11-16**: **បង្កើតប្រព័ន្ធ Dynamic On-Chain Role Detection ពេល Connect Wallet** (`useUserRoles.ts`)៖ ធ្វើការ Scan ស្វ័យប្រវត្តិនូវ Safe Multisig Signer (2-of-3 Owners), Token Super Admin (`DEFAULT_ADMIN_ROLE`), Token Minter (`MINTER_ROLE`), និង Burner (`BURNER_ROLE`)។ បង្ហាញ Role Badge និង Permissions List លើ App Header និងទំព័រ Overview យ៉ាងច្បាស់លាស់។ Production Build និង Hardhat Unit Tests (62/62) Pass ១០០%។
