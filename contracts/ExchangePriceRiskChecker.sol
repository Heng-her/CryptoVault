// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ChainlinkPriceConsumer} from "./ChainlinkPriceConsumer.sol";

/**
 * @title ExchangePriceRiskChecker
 * @notice ម៉ូឌុលត្រួតពិនិត្យហានិភ័យតម្លៃរវាងតម្លៃទីផ្សារ Exchange និងតម្លៃយោង Chainlink Oracle
 * @dev ប្រើប្រាស់សម្រាប់ Circuit Breaker ការពារការកេងបន្លំតម្លៃ (Price Manipulation) ឬបញ្ហាកកស្ទះទិន្នន័យ (Stale Data)
 */
contract ExchangePriceRiskChecker {
    // ==========================================
    // DATA STRUCTURES & STATE
    // ==========================================

    /// @notice ស្ថានភាពហានិភ័យនៃតម្លៃ
    enum RiskStatus {
        SAFE,                  // គម្លាតតម្លៃស្ថិតក្នុងកម្រិតសុវត្ថិភាព (<= maxDeviationBps)
        DEVIATION_EXCEEDED     // គម្លាតតម្លៃលើសកម្រិតអនុញ្ញាត (> maxDeviationBps)
    }

    /// @notice កិច្ចសន្យា ChainlinkPriceConsumer សម្រាប់ទាញយក reference price ដែលបាន normalize រួច
    ChainlinkPriceConsumer public immutable priceConsumer;

    /// @notice កម្រិតគម្លាតអតិបរមាដែលអនុញ្ញាត គិតជា Basis Points (ឧ. 500 bps = 5%)
    uint256 public maxDeviationBps;

    /// @notice អាសយដ្ឋានអ្នកគ្រប់គ្រងកិច្ចសន្យា (Admin / Multisig)
    address public owner;

    // ==========================================
    // EVENTS
    // ==========================================

    /// @notice ជូនដំណឹងនៅពេលមានការត្រួតពិនិត្យហានិភ័យតម្លៃ
    event PriceRiskChecked(
        uint256 indexed samplePrice,
        uint256 indexed referencePrice,
        uint256 deviationBps,
        RiskStatus status
    );

    /// @notice ជូនដំណឹងពិសេស (Alert) នៅពេលតម្លៃខុសប្លែកគ្នាខ្លាំងលើសកម្រិតកំណត់ (Potential Anomaly)
    event PriceRiskAlert(
        uint256 indexed samplePrice,
        uint256 indexed referencePrice,
        uint256 deviationBps
    );

    /// @notice ជូនដំណឹងនៅពេលកម្រិត Threshold ត្រូវបានកែប្រែ
    event MaxDeviationBpsUpdated(uint256 oldThreshold, uint256 newThreshold);

    // ==========================================
    // CUSTOM ERRORS
    // ==========================================
    error Unauthorized();
    error InvalidSamplePrice();
    error InvalidThreshold(uint256 threshold);

    // ==========================================
    // MODIFIERS
    // ==========================================
    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    // ==========================================
    // CONSTRUCTOR
    // ==========================================
    /**
     * @param _priceConsumerAddress អាសយដ្ឋានកិច្ចសន្យា ChainlinkPriceConsumer
     * @param _maxDeviationBps កម្រិតគម្លាតអតិបរមា (ឧ. 500 = 5%, អតិបរមា 10000 = 100%)
     */
    constructor(address _priceConsumerAddress, uint256 _maxDeviationBps) {
        require(_priceConsumerAddress != address(0), "Invalid consumer address");
        if (_maxDeviationBps == 0 || _maxDeviationBps > 10000) {
            revert InvalidThreshold(_maxDeviationBps);
        }

        priceConsumer = ChainlinkPriceConsumer(_priceConsumerAddress);
        maxDeviationBps = _maxDeviationBps;
        owner = msg.sender;
    }

    // ==========================================
    // ADMINISTRATIVE FUNCTIONS
    // ==========================================

    /**
     * @notice កែប្រែកម្រិត threshold អនុញ្ញាត
     * @param _newMaxDeviationBps កម្រិត threshold ថ្មីគិតជា Basis Points
     */
    function setMaxDeviationBps(uint256 _newMaxDeviationBps) external onlyOwner {
        if (_newMaxDeviationBps == 0 || _newMaxDeviationBps > 10000) {
            revert InvalidThreshold(_newMaxDeviationBps);
        }
        emit MaxDeviationBpsUpdated(maxDeviationBps, _newMaxDeviationBps);
        maxDeviationBps = _newMaxDeviationBps;
    }

    // ==========================================
    // CORE RISK-CHECK LOGIC
    // ==========================================

    /**
     * @notice គណនាគម្លាត Deviation គិតជា Basis Points (1 bps = 0.01%)
     * @dev រូបមន្ត: (|samplePrice - referencePrice| * 10,000) / referencePrice
     * @param samplePrice តម្លៃជួញដូរលើ Exchange (18 decimals)
     * @param referencePrice តម្លៃយោងពី Oracle (18 decimals)
     * @return deviationBps គម្លាតគិតជា Basis Points
     */
    function calculateDeviationBps(uint256 samplePrice, uint256 referencePrice)
        public
        pure
        returns (uint256 deviationBps)
    {
        require(referencePrice > 0, "Reference price must be positive");

        uint256 diff = samplePrice > referencePrice
            ? samplePrice - referencePrice
            : referencePrice - samplePrice;

        return (diff * 10000) / referencePrice;
    }

    /**
     * @notice ត្រួតពិនិត្យហានិភ័យតម្លៃរវាង Exchange និង Reference Price
     * @dev នឹង Revert ដោយស្វ័យប្រវត្តិ ប្រសិនបើ Oracle ផ្តល់តម្លៃ Invalid ឬ Stale (ការពារ Circuit Breaker)
     * @param samplePrice តម្លៃជួញដូរគំរូនៅលើ Exchange (18 decimals)
     * @return status ស្ថានភាពហានិភ័យ (SAFE ឬ DEVIATION_EXCEEDED)
     * @return deviationBps គម្លាតជាក់ស្តែងគិតជា Basis Points
     * @return referencePrice តម្លៃយោងទទួលបានពី Oracle (18 decimals)
     */
    function checkPriceRisk(uint256 samplePrice)
        external
        returns (RiskStatus status, uint256 deviationBps, uint256 referencePrice)
    {
        if (samplePrice == 0) revert InvalidSamplePrice();

        // ១. ទាញយក reference price ដែលបាន normalize រួចពី PriceConsumer
        // ប្រសិនបើ Oracle Stale ឬ Invalid នោះ getNormalizedPrice() នឹង Revert ភ្លាមៗ
        referencePrice = priceConsumer.getNormalizedPrice();

        // ២. គណនាគម្លាត Deviation គិតជា Bps
        deviationBps = calculateDeviationBps(samplePrice, referencePrice);

        // ៣. វាយតម្លៃស្ថានភាពហានិភ័យ
        if (deviationBps > maxDeviationBps) {
            status = RiskStatus.DEVIATION_EXCEEDED;
            emit PriceRiskAlert(samplePrice, referencePrice, deviationBps);
        } else {
            status = RiskStatus.SAFE;
        }

        emit PriceRiskChecked(samplePrice, referencePrice, deviationBps, status);

        return (status, deviationBps, referencePrice);
    }

    /**
     * @notice មុខងារ Read-only សម្រាប់ពិនិត្យហានិភ័យដោយមិនបាច់ចំណាយ Gas (View)
     * @param samplePrice តម្លៃជួញដូរគំរូនៅលើ Exchange (18 decimals)
     */
    function inspectPriceRisk(uint256 samplePrice)
        external
        view
        returns (RiskStatus status, uint256 deviationBps, uint256 referencePrice)
    {
        if (samplePrice == 0) revert InvalidSamplePrice();

        referencePrice = priceConsumer.getNormalizedPrice();
        deviationBps = calculateDeviationBps(samplePrice, referencePrice);

        status = deviationBps > maxDeviationBps
            ? RiskStatus.DEVIATION_EXCEEDED
            : RiskStatus.SAFE;

        return (status, deviationBps, referencePrice);
    }
}

