#include "evaluate.h"
#include <algorithm>

Evaluator::LinePattern Evaluator::analyzeLine(const Board& board, int row, int col,
                                                int dr, int dc, Stone stone) {
    LinePattern pattern = {1, 0};
    
    // 正方向
    for (int i = 1; i <= 4; ++i) {
        int nr = row + dr * i;
        int nc = col + dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (board.getStone(nr, nc) == stone) {
            pattern.count++;
        } else if (board.getStone(nr, nc) == Stone::EMPTY) {
            pattern.openEnds++;
            break;
        } else {
            break;
        }
    }
    
    // 反方向
    for (int i = 1; i <= 4; ++i) {
        int nr = row - dr * i;
        int nc = col - dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (board.getStone(nr, nc) == stone) {
            pattern.count++;
        } else if (board.getStone(nr, nc) == Stone::EMPTY) {
            pattern.openEnds++;
            break;
        } else {
            break;
        }
    }
    
    return pattern;
}

int Evaluator::patternScore(const LinePattern& pattern) {
    if (pattern.count >= 5) return FIVE_SCORE;
    
    if (pattern.count == 4) {
        if (pattern.openEnds == 2) return OPEN_FOUR_SCORE;
        if (pattern.openEnds == 1) return HALF_FOUR_SCORE;
        return 0; // 死四，没用
    }
    
    if (pattern.count == 3) {
        if (pattern.openEnds == 2) return OPEN_THREE_SCORE;
        if (pattern.openEnds == 1) return HALF_THREE_SCORE;
        return 0;
    }
    
    if (pattern.count == 2) {
        if (pattern.openEnds == 2) return OPEN_TWO_SCORE;
        if (pattern.openEnds == 1) return HALF_TWO_SCORE;
        return 0;
    }
    
    return 0;
}

int Evaluator::evaluateBoard(const Board& board, Stone player) {
    Stone opponent = (player == Stone::BLACK) ? Stone::WHITE : Stone::BLACK;
    int score = 0;
    
    const int dirs[4][2] = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
    
    // 只评估有棋子的位置
    for (int r = 0; r < BOARD_SIZE; ++r) {
        for (int c = 0; c < BOARD_SIZE; ++c) {
            if (board.getStone(r, c) == Stone::EMPTY) continue;
            
            Stone currentStone = board.getStone(r, c);
            int sign = (currentStone == player) ? 1 : -1;
            
            // 每个方向只评估一次（避免重复，只评估作为"起点"的位置）
            for (const auto& dir : dirs) {
                int pr = r - dir[0];
                int pc = c - dir[1];
                if (pr >= 0 && pr < BOARD_SIZE && pc >= 0 && pc < BOARD_SIZE) {
                    if (board.getStone(pr, pc) == currentStone) continue; // 已评估过
                }
                
                auto pattern = analyzeLine(board, r, c, dir[0], dir[1], currentStone);
                score += sign * patternScore(pattern);
            }
        }
    }
    
    return score;
}

int Evaluator::evaluatePosition(const Board& board, int row, int col, Stone player) {
    Stone opponent = (player == Stone::BLACK) ? Stone::WHITE : Stone::BLACK;
    int score = 0;
    
    // 评估下在这里的进攻价值
    const int dirs[4][2] = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
    for (const auto& dir : dirs) {
        auto pattern = analyzeLine(board, row, col, dir[0], dir[1], player);
        score += patternScore(pattern) * 10;  // 进攻权重
        
        // 评估防守价值（对手下在这里的威胁）
        auto defPattern = analyzeLine(board, row, col, dir[0], dir[1], opponent);
        score += patternScore(defPattern) * 9;   // 防守权重略低
    }
    
    // 靠近中心加成
    int centerDist = abs(row - 7) + abs(col - 7);
    score += (14 - centerDist) * 5;
    
    return score;
}
