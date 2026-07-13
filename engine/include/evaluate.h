#ifndef EVALUATE_H
#define EVALUATE_H

#include "board.h"
#include <vector>

// 棋型评分
const int FIVE_SCORE       = 1000000;
const int OPEN_FOUR_SCORE  = 100000;
const int HALF_FOUR_SCORE  = 10000;
const int OPEN_THREE_SCORE = 10000;
const int HALF_THREE_SCORE = 1000;
const int OPEN_TWO_SCORE   = 1000;
const int HALF_TWO_SCORE   = 100;

// 局面评估器
class Evaluator {
public:
    // 评估整个棋盘对指定玩家的得分
    static int evaluateBoard(const Board& board, Stone player);
    
    // 快速评估某个位置的价值（用于走法排序）
    static int evaluatePosition(const Board& board, int row, int col, Stone player);

private:
    // 分析一条线上的棋型
    struct LinePattern {
        int count;      // 连续棋子数
        int openEnds;   // 开放端数 (0, 1, 2)
    };
    
    static LinePattern analyzeLine(const Board& board, int row, int col, 
                                    int dr, int dc, Stone stone);
    static int patternScore(const LinePattern& pattern);
};

#endif // EVALUATE_H
