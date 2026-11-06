// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @notice Interface ស្តង់ដារ AggregatorV3 របស់ Chainlink
 */
interface AggregatorV3Interface {
    function decimals() external view returns (uint8);
    function description() external view returns (string memory);
    function version() external view returns (uint256);
    function latestRoundData()
        external
        view
        returns (
            uint80 roundId,
            int256 answer,
            uint256 startedAt,
            uint256 updatedAt,
            uint80 answeredInRound
        );
}

/**
 * @title ChainlinkPriceConsumer
 * @notice កិច្ចសន្យាអាន និងផ្ទៀងផ្ទាត់ទិន្នន័យតម្លៃ Chainlink ប្រកបដោយសុវត្ថិភាពខ្ពស់
 * @dev បំពាក់ដោយការត្រួតពិនិត្យ 4-Point Security Check និង Decimal Normalization ទៅកាន់ 18 Decimals
 * 
 * ឯកសារយោងអាសយដ្ឋានផ្លូវការ (Official Directory Reference):
 * Network: Ethereum Sepolia Testnet
 * Pair: ETH / USD
 * Address: 0x694AA1769357215DE4FAC081bf1f309aDC325306
 * Decimals: 8
 */
contract ChainlinkPriceConsumer {
    AggregatorV3Interface public immutable priceFeed;
    uint256 public immutable maxStaleness; // រយៈពេលកកស្ទះអតិបរមាដែលអនុញ្ញាត (ឧ. 3600s = 1h)

    // ==========================================
    // CUSTOM ERRORS
    // ==========================================
    error InvalidPrice(int256 price);
    error IncompleteRound();
    error StalePrice(uint256 updatedAt, uint256 timeDifference);
    error StaleRound(uint80 answeredInRound, uint80 roundId);
    error UnsupportedDecimals(uint8 decimals);

    constructor(address _priceFeedAddress, uint256 _maxStaleness) {
        require(_priceFeedAddress != address(0), "Invalid feed address");
        require(_maxStaleness > 0, "Invalid staleness threshold");

        priceFeed = AggregatorV3Interface(_priceFeedAddress);
        maxStaleness = _maxStaleness;
    }

    /**
     * @notice អានតម្លៃចេញពី Chainlink និងត្រួតពិនិត្យលក្ខខណ្ឌសុវត្ថិភាពទាំង ៤
     * @return rawPrice តម្លៃដើមពី Oracle (int256)
     * @return updatedAt ពេលវេលាដែលតម្លៃត្រូវបានកត់ត្រា
     */
    function getLatestPriceWithChecks() public view returns (int256 rawPrice, uint256 updatedAt) {
        (
            uint80 roundId,
            int256 answer,
            ,
            uint256 _updatedAt,
            uint80 answeredInRound
        ) = priceFeed.latestRoundData();

        // Check 1: តម្លៃត្រូវតែវិជ្ជមានសុទ្ធ (> 0)
        if (answer <= 0) {
            revert InvalidPrice(answer);
        }

        // Check 2: ជុំត្រូវតែបញ្ចប់រួចរាល់ (updatedAt != 0)
        if (_updatedAt == 0) {
            revert IncompleteRound();
        }

        // Check 3: ទិន្នន័យមិនត្រូវកកស្ទះហួសកំណត់ឡើយ (block.timestamp - updatedAt <= maxStaleness)
        if (block.timestamp < _updatedAt || block.timestamp - _updatedAt > maxStaleness) {
            revert StalePrice(_updatedAt, block.timestamp - _updatedAt);
        }

        // Check 4: ជុំត្រូវតែត្រឹមត្រូវ និងទាន់សម័យ (answeredInRound >= roundId)
        if (answeredInRound < roundId) {
            revert StaleRound(answeredInRound, roundId);
        }

        return (answer, _updatedAt);
    }

    /**
     * @notice អានតម្លៃ និងបំប្លែងទសភាគ (Normalize) ទៅកាន់ស្តង់ដារ 18 Decimals
     * @dev គូ USD ភាគច្រើនមាន 8 decimals ដូច្នេះត្រូវគុណបន្ថែម 10^10 ដើម្បីស្មើ 18 decimals
     * @return normalizedPrice តម្លៃគិតជា 18 Decimals (Wei format)
     */
    function getNormalizedPrice() external view returns (uint256 normalizedPrice) {
        (int256 answer, ) = getLatestPriceWithChecks();
        uint8 feedDecimals = priceFeed.decimals();

        if (feedDecimals > 18) {
            revert UnsupportedDecimals(feedDecimals);
        }

        // Scale up to 18 decimals
        uint256 multiplier = 10 ** (18 - feedDecimals);
        return uint256(answer) * multiplier;
    }
}

