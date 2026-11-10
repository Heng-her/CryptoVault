# CryptoVault — Blockchain Learning Lab

[![Live Web3 DApp](https://img.shields.io/badge/Live_Demo-Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare)](https://cryptovault.crypten.workers.dev/)
[![Sepolia Testnet](https://img.shields.io/badge/Network-Ethereum_Sepolia-627EEA?style=for-the-badge&logo=ethereum)](https://sepolia.etherscan.io/)
[![Passing Tests](https://img.shields.io/badge/Automated_Tests-62%2F62_Passed-brightgreen?style=for-the-badge)](https://github.com/Heng-her/CryptoVault/actions)

🌐 **Live Web3 Application URL**: [https://cryptovault.crypten.workers.dev/](https://cryptovault.crypten.workers.dev/)
**_ this is my domain for production _** [https://app.hengcrypten.online](https://app.hengcrypten.online)

CryptoVault គឺជាគម្រោងអនុវត្តផ្ទាល់ (Hands-on Lab) សម្រាប់សិក្សាស្វែងយល់ស៊ីជម្រៅអំពីការអភិវឌ្ឍប្រព័ន្ធ Smart Contract ប្រកបដោយសុវត្ថិភាព ស្របតាមស្តង់ដារវិស្វកម្មស្ថាបត្យកម្ម Blockchain ទំនើប។

គម្រោងនេះគ្របដណ្តប់លើប្រធានបទស្នូលសំខាន់ៗចំនួន ៦៖

1. **Solidity & EVM Core Foundations**: Mappings, Structs, Modifiers, Custom Errors, Payable, និង Checks-Effects-Interactions (CEI) Pattern។
2. **Standard & Governance Tokens (ERC-20)**: OpenZeppelin v5, Integer Decimals, Role-Based Access Control (RBAC)។
3. **Multisignature Governance (Safe 2-of-3)**: M-of-N threshold, proposal, multi-approval, execution, និង replay protection។
4. **Proxy Upgrades (UUPS Pattern)**: Proxy & Implementation architecture, storage layout preservation, និង access control។
5. **Timelock & Emergency Safeguards**: Delay periods, scheduling, execution, និង emergency cancellation។
6. **Oracles & Price-Risk Circuit Breakers**: Chainlink AggregatorV3 integration, 4-point security checks, decimal normalization, និង percentage deviation circuit breakers។

---

## 1. ស្ថាបត្យកម្មប្រព័ន្ធ (System Architecture Diagram)

```mermaid
flowchart TD
    subgraph Governance ["🏛️ Governance & Access Control"]
        Owners["Key Owners (3 Wallets)"] -->|Propose & Sign 2-of-3| Multisig["Safe Multisig Mock (2-of-3)"]
        Multisig -->|Propose Action| Timelock["CryptoVault Timelock (Delay: 2 Days)"]
        Timelock -->|Canceller Role| EmergencyCancel["Emergency Cancellation"]
    end

    subgraph Administration ["⚙️ Controlled Administration"]
        Timelock -->|Authorized Execution| GovToken["CryptoVault Governance Token"]
        Timelock -->|Upgrade Authorization| UUPSProxy["VaultProxy (UUPS)"]
    end

    subgraph TokenEngine ["🪙 Token & Storage Engine"]
        GovToken -->|MINTER_ROLE| MinterBot["Automated Minter"]
        GovToken -->|BURNER_ROLE| BurnerAccount["Token Burner"]
        UUPSProxy -->|delegatecall| VaultImpl["Vault Implementation (V1 / V2)"]
    end

    subgraph OracleRiskEngine ["📈 Oracle & Price-Risk Engine"]
        ChainlinkDON["Chainlink Oracle Network"] -->|latestRoundData| MockAggregator["MockV3Aggregator (ETH/USD)"]
        MockAggregator -->|Decimals & Round Checks| PriceConsumer["ChainlinkPriceConsumer (4-Point Checks)"]
        PriceConsumer -->|18 Decimals Reference Price| RiskChecker["ExchangePriceRiskChecker"]
        ExchangeTrader["Exchange / Orderbook Price"] -->|Sample Price| RiskChecker
        RiskChecker -->|Deviation > 5% / Stale| CircuitBreaker["🚨 Circuit Breaker Alert / Revert"]
        RiskChecker -->|Deviation <= 5%| SafeTrade["✅ SAFE Status"]
    end
```

---

## 2. អាសយដ្ឋានកិច្ចសន្យាផ្លូវការលើ Ethereum Sepolia Testnet (Live Deployments)

កិច្ចសន្យាទាំង ៣ ត្រូវបាន Deploy និងផ្ទៀងផ្ទាត់ដោយផ្ទាល់លើ **Ethereum Sepolia Testnet**៖

| កិច្ចសន្យា (Contract)                | អាសយដ្ឋាន (Deployed Address)                 | Verified Explorer & Source Code                                                                                                                                                                                                                                                                                      |
| ------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CryptoVaultGovernanceToken (CVG)** | `0x7ce34bcf814660e06956151d20f9471d7b31ef0a` | [Blockscout Code](https://eth-sepolia.blockscout.com/address/0x7ce34bcf814660e06956151d20f9471d7b31ef0a#code) \| [Sourcify](https://sourcify.dev/server/repo-ui/11155111/0x7ce34bcf814660e06956151d20f9471d7b31ef0a) \| [Etherscan](https://sepolia.etherscan.io/address/0x7ce34bcf814660e06956151d20f9471d7b31ef0a) |
| **ChainlinkPriceConsumer**           | `0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e` | [Blockscout Code](https://eth-sepolia.blockscout.com/address/0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e#code) \| [Sourcify](https://sourcify.dev/server/repo-ui/11155111/0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e) \| [Etherscan](https://sepolia.etherscan.io/address/0x9d293215d20c9c13c01b7ce97a41ff15ebe7ca0e) |
| **ExchangePriceRiskChecker**         | `0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e` | [Blockscout Code](https://eth-sepolia.blockscout.com/address/0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e#code) \| [Sourcify](https://sourcify.dev/server/repo-ui/11155111/0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e) \| [Etherscan](https://sepolia.etherscan.io/address/0x5dfde2a2e5ecfdc7cc95ce93372b8980512cb46e) |
| **Safe Multisig (2-of-3)**           | `0x72f6E37A87143E6544542355B11f75B152C6f014` | [Safe App](https://app.safe.global/home?safe=sep:0x72f6E37A87143E6544542355B11f75B152C6f014) \| [Etherscan](https://sepolia.etherscan.io/address/0x72f6E37A87143E6544542355B11f75B152C6f014)                                                                                                                         |
| **CryptoVaultTokenSale**             | `0xf7744a7c13500ba72f9175ea87dea1352ccad4a0` | [Etherscan](https://sepolia.etherscan.io/address/0xf7744a7c13500ba72f9175ea87dea1352ccad4a0)                                                                                                                                                                                                                         |
| **CryptoVaultSwap (DEX AMM)**        | `0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b` | [Etherscan](https://sepolia.etherscan.io/address/0x0bafdfcbb44d26b47e1f7866475f081b5ca7178b)                                                                                                                                                                                                                         |

---

## 3. បញ្ជីកិច្ចសន្យា និងតួនាទី (Contracts & Roles Directory)

| កិច្ចសន្យា (Contract)          | ទីតាំង (Location)                          | តួនាទី និងការទទួលខុសត្រូវ (Responsibilities)                                               |
| ------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| **Counter**                    | `contracts/Counter.sol`                    | កិច្ចសន្យាដំបូងផ្ទៀងផ្ទាត់ Hardhat 3, Viem និង Deployment pipeline                         |
| **VaultPractice**              | `contracts/VaultPractice.sol`              | អនុវត្ត Solidity fundamentals, deposit/withdraw, CEI pattern និង Custom errors             |
| **CryptoVaultToken**           | `contracts/CryptoVaultToken.sol`           | ស្តង់ដារ OpenZeppelin ERC-20, Decimals, Allowances និង Transfers                           |
| **CryptoVaultGovernanceToken** | `contracts/CryptoVaultGovernanceToken.sol` | OpenZeppelin AccessControl, `DEFAULT_ADMIN_ROLE`, `MINTER_ROLE`, `BURNER_ROLE`             |
| **SafeMultisigMock**           | `contracts/SafeMultisigMock.sol`           | កិច្ចសន្យា Multisig (2-of-3 Threshold), Proposal, Nonce, Confirmation & Replay protection  |
| **VaultV1 & VaultV2**          | `contracts/upgradeable/`                   | កិច្ចសន្យា Logic តាម UUPS Pattern, Initializers, Storage layout append-only                |
| **VaultProxy**                 | `contracts/upgradeable/VaultProxy.sol`     | Proxy រក្សាទុក State variables និងបញ្ជូន call តាម `delegatecall`                           |
| **CryptoVaultTimelock**        | `contracts/CryptoVaultTimelock.sol`        | បង្ខំឱ្យមានការពន្យារពេល (Delay) មុននឹងអនុវត្តប្រតិបត្តិការរដ្ឋបាលសំខាន់ៗ                   |
| **TimelockManagedVault**       | `contracts/TimelockManagedVault.sol`       | Vault គំរូដែលតម្រូវឱ្យប្រតិបត្តិការត្រូវបានសម្រេចតាមរយៈ Timelock ប៉ុណ្ណោះ                  |
| **MockV3Aggregator**           | `contracts/mocks/MockV3Aggregator.sol`     | កិច្ចសន្យា Mock Chainlink Aggregator សម្រាប់ Local Unit Testing                            |
| **ChainlinkPriceConsumer**     | `contracts/ChainlinkPriceConsumer.sol`     | អានតម្លៃ Oracle ជាមួយ 4-point security check និងបំលែងទៅកាន់ 18 Decimals                    |
| **ExchangePriceRiskChecker**   | `contracts/ExchangePriceRiskChecker.sol`   | គណនា Percentage deviation (Bps), ផ្តល់សញ្ញា Alert និង Revert នៅពេល Stale                   |
| **CryptoVaultTokenSale**       | `contracts/CryptoVaultTokenSale.sol`       | កិច្ចសន្យាលក់កាក់ CVG ដោយផ្ទាល់ជាមួយ ETH (ចំណូលចូល Safe Multisig)                          |
| **CryptoVaultSwap**            | `contracts/CryptoVaultSwap.sol`            | Automated Market Maker (AMM DEX) ដោះដូរទ្វេទិស ETH ↔ CVG តាម Constant Product (x \* y = k) |

---

## 4. ការដំឡើង និងដំណើរការតេស្ត (Setup & Testing Instructions)

### Prerequisites

- Node.js `v22.x` ឬខ្ពស់ជាងនេះ
- `pnpm` (`npm install -g pnpm`)

### ការតេស្ត និងដំណើរការ (Commands)

```bash
# ១. ដំឡើង Dependencies
pnpm install

# ២. Compile Smart Contracts ទាំងអស់
pnpm hardhat compile

# ៣. ដំណើរការ Automated Test Suite ទាំង ៥១ តេស្ត
pnpm hardhat test

# ៤. Deploy សាកល្បងទៅកាន់ Hardhat Local Network
pnpm hardhat run scripts/deploy.ts

# ៥. Deploy ទៅកាន់ Ethereum Sepolia Public Testnet
pnpm hardhat run scripts/deploySepolia.ts --network sepolia

# ៦. ដំណើរការ Web3 Frontend (Vue 3 + Vite)
pnpm frontend:dev

# ៧. Build Frontend សម្រាប់ Cloudflare Pages
pnpm frontend:build
```

---

## 5. ស្ថាបត្យកម្ម Web3 Frontend (Vue 3 + Viem)

Frontend ត្រូវបានរៀបចំក្នុងថត `frontend/` ដោយភ្ជាប់ផ្ទាល់ទៅកាន់ Sepolia Testnet៖

- **Wallet Connection**: ភ្ជាប់ MetaMask, ប្តូរ Network ទៅកាន់ Sepolia ដោយស្វ័យប្រវត្តិ និងបង្ហាញសមតុល្យ ETH។
- **Token Manager**: បង្ហាញ Total Supply, សមតុល្យ CVG និងប៊ូតុង Mint 100 CVG ប្រសិនបើមាន `MINTER_ROLE`។
- **Chainlink Oracle Card**: បង្ហាញតម្លៃ Live ETH/USD ពី Chainlink ជាមួយ 4-Point Security Checks។
- **Price-Risk Simulator**: ផ្ទាំងសាកល្បង Circuit Breaker គណនា Deviation % ជាមួយសញ្ញា Alert ភ្លាមៗ (Safe vs Deviation Exceeded)។

---

## 6. លទ្ធផលតេស្តស្វ័យប្រវត្តិ (Automated Test Verification)

គម្រោងនេះមាន **51 Passing Tests** គ្របដណ្តប់លើ Test Suites ចំនួន ១០ ដោយជោគជ័យ ១០០%៖

- `ChainlinkPriceConsumer.test.ts` (6 tests): Valid normalization, zero/negative rejection, stale rejection, round validation.
- `Counter.test.ts` (3 tests): Initial state, increment, custom value.
- `CryptoVaultGovernanceToken.test.ts` (6 tests): RBAC admin assignment, unauthorized mint rejection, grant/revoke verification.
- `CryptoVaultToken.test.ts` (5 tests): ERC-20 transfers, insufficient balance reverts, allowances, transferFrom.
- `ExchangePriceRiskChecker.test.ts` (6 tests): Safe deviation, upward/downward alert, stale circuit breaker, corrupt oracle rejection, threshold management.
- `MultisigAdminIntegration.test.ts` (4 tests): Multisig controlling token admin, unauthorized individual revert, 2-of-3 granted minting.
- `SafeMultisigMock.test.ts` (6 tests): 2-of-3 threshold verification, 1-confirmation rejection, replay attack protection.
- `TimelockGovernance.test.ts` (6 tests): Timelock delay enforcement, premature execution rejection, successful execution after delay, emergency cancellation.
- `VaultPractice.test.ts` (6 tests): Deposit/withdraw, CEI balance update, unauthorized pause revert, pure fee calculation.
- `VaultUpgrade.test.ts` (3 tests): UUPS proxy initialization, unauthorized upgrade revert, state preservation across V1 -> V2.

---

## 7. ដែនកំណត់ និងការពិចារណាសុវត្ថិភាព (Known Limitations & Security Considerations)

1. **Learning Purpose Only**: កិច្ចសន្យាក្នុងគម្រោងនេះត្រូវបានបង្កើតឡើងសម្រាប់គោលបំណងសិក្សា (Educational Demonstration) មិនមែនជា Production-ready code ឡើយ។ មិនត្រូវប្រើប្រាស់ក្នុង Mainnet ឬជាមួយមូលនិធិពិតប្រាកដឡើយ។
2. **Safe Multisig Mock**: កិច្ចសន្យា `SafeMultisigMock.sol` គឺជា Mock អនុវត្ត Logic ស្នូលនៃ M-of-N threshold ក្នុងបរិស្ថាន Local។ សម្រាប់ Production ត្រូវប្រើប្រាស់ Canonical Gnosis Safe Contracts ដែលបាន audit រួច។
3. **Single Oracle Feed Dependency**: ក្នុងការអនុវត្តជាក់ស្តែង ប្រព័ន្ធ Exchange មិនគួរពឹងផ្អែកលើ Feed តែមួយឡើយ ប៉ុន្តែត្រូវប្រើ Multi-Oracle Aggregation (Chainlink + Uniswap TWAP + Pyth) ដើម្បីទប់ទល់នឹង outage ឬ manipulation។
4. **Storage Layout Collision**: រាល់ពេលធ្វើ Upgrade លើ UUPS/Transparent Proxies ត្រូវប្រុងប្រយ័ត្នខ្ពស់មិនត្រូវលុប ឬផ្លាស់ប្តូរលំដាប់ State Variables ចាស់ៗឡើយ (ប្រើតែ Append-Only Pattern)។
5. **Key Management & Centralization Risk**: កិច្ចសន្យាណាដែលមាន Admin Role ត្រូវតែប្រគល់សិទ្ធិទៅកាន់ Multisig + Timelock ជានិច្ច ដើម្បីជៀសវាងចំណុចខ្សោយ Single Point of Failure (EOA private key compromise)។
