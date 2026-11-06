// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/**
 * @title MockV3Aggregator
 * @notice Mock កិច្ចសន្យា Chainlink Price Feed សម្រាប់ការធ្វើតេស្តក្នុង Local Hardhat Network
 * @dev យកគំរូតាម AggregatorV3Interface ផ្លូវការរបស់ Chainlink
 */
contract MockV3Aggregator {
    uint8 public decimals;
    string public description;
    uint256 public version = 1;

    uint80 private currentRoundId;
    int256 private currentAnswer;
    uint256 private currentStartedAt;
    uint256 private currentUpdatedAt;
    uint80 private currentAnsweredInRound;

    constructor(uint8 _decimals, int256 _initialAnswer) {
        decimals = _decimals;
        description = "Mock ETH / USD Feed";
        updateRoundData(1, _initialAnswer, block.timestamp, 1);
    }

    /**
     * @notice Helper សម្រាប់ផ្លាស់ប្តូរទិន្នន័យ Round ក្នុងពេលធ្វើតេស្ត
     */
    function updateRoundData(
        uint80 _roundId,
        int256 _answer,
        uint256 _updatedAt,
        uint80 _answeredInRound
    ) public {
        currentRoundId = _roundId;
        currentAnswer = _answer;
        currentStartedAt = _updatedAt;
        currentUpdatedAt = _updatedAt;
        currentAnsweredInRound = _answeredInRound;
    }

    function latestRoundData()
        external
        view
        returns (
            uint80 roundId,
            int256 answer,
            uint256 startedAt,
            uint256 updatedAt,
            uint80 answeredInRound
        )
    {
        return (
            currentRoundId,
            currentAnswer,
            currentStartedAt,
            currentUpdatedAt,
            currentAnsweredInRound
        );
    }
}

