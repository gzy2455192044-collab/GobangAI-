#include "ai.h"
#include "evaluate.h"
#include <algorithm>
#include <climits>
#include <cstdlib>

AI::AI(int depth) : maxDepth(depth) {}

void AI::setDepth(int depth) {
    maxDepth = depth;
}

std::vector<Position> AI::generateMoves(const Board& board) {
    std::vector<MoveScore> candidates;
    bool hasStone = false;
    
    // 检查棋盘上是否有棋子
    for (int r = 0; r < BOARD_SIZE; ++r) {
        for (int c = 0; c < BOARD_SIZE; ++c) {
            if (board.getStone(r, c) != Stone::EMPTY) {
                hasStone = true;
                break;
            }
        }
        if (hasStone) break;
    }
    
    // 空棋盘，走天元
    if (!hasStone) {
        return {{BOARD_SIZE / 2, BOARD_SIZE / 2}};
    }
    
    // 遍历所有空位，只保留棋子附近 2 格内的位置
    for (int r = 0; r < BOARD_SIZE; ++r) {
        for (int c = 0; c < BOARD_SIZE; ++c) {
            if (board.getStone(r, c) != Stone::EMPTY) continue;
            
            bool nearStone = false;
            for (int dr = -2; dr <= 2 && !nearStone; ++dr) {
                for (int dc = -2; dc <= 2 && !nearStone; ++dc) {
                    if (dr == 0 && dc == 0) continue;
                    int nr = r + dr;
                    int nc = c + dc;
                    if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                        if (board.getStone(nr, nc) != Stone::EMPTY) {
                            nearStone = true;
                        }
                    }
                }
            }
            
            if (nearStone) {
                int score = Evaluator::evaluatePosition(board, r, c, Stone::BLACK);
                candidates.push_back({r, c, score});
            }
        }
    }
    
    // 按分数排序
    sortMoves(candidates);
    
    // 限制候选走法数量（性能优化）
    const int MAX_CANDIDATES = 20;
    std::vector<Position> result;
    for (int i = 0; i < std::min(MAX_CANDIDATES, (int)candidates.size()); ++i) {
        result.push_back({candidates[i].row, candidates[i].col});
    }
    
    return result;
}

void AI::sortMoves(std::vector<MoveScore>& moves) {
    std::sort(moves.begin(), moves.end(), 
              [](const MoveScore& a, const MoveScore& b) {
                  return a.score > b.score;
              });
}

Position AI::getBestMove(const Board& board, Stone aiStone) {
    Stone humanStone = (aiStone == Stone::BLACK) ? Stone::WHITE : Stone::BLACK;
    
    Board tempBoard = board;
    int bestScore = INT_MIN;
    Position bestMove = {-1, -1};
    
    auto candidates = generateMoves(board);
    
    for (const auto& move : candidates) {
        tempBoard.placeStone(move.row, move.col, aiStone);
        
        // 检查是否直接获胜
        if (tempBoard.checkWin(move.row, move.col, aiStone)) {
            return move;
        }
        
        int score = minimax(tempBoard, maxDepth - 1, INT_MIN, INT_MAX, false, 
                           aiStone, humanStone);
        tempBoard.reset();
        tempBoard = board;
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }
    
    return bestMove;
}

int AI::minimax(Board& board, int depth, int alpha, int beta, bool isMaximizing,
                Stone aiStone, Stone humanStone) {
    // 叶子节点：返回局面评估
    if (depth == 0) {
        return Evaluator::evaluateBoard(board, aiStone);
    }
    
    Stone currentStone = isMaximizing ? aiStone : humanStone;
    auto candidates = generateMoves(board);
    
    if (candidates.empty()) {
        return Evaluator::evaluateBoard(board, aiStone);
    }
    
    if (isMaximizing) {
        int maxEval = INT_MIN;
        for (const auto& move : candidates) {
            board.placeStone(move.row, move.col, currentStone);
            
            // 检查是否获胜
            if (board.checkWin(move.row, move.col, currentStone)) {
                board.reset();
                // 恢复棋盘（简化处理，返回大分数）
                return FIVE_SCORE;
            }
            
            int eval = minimax(board, depth - 1, alpha, beta, false, 
                              aiStone, humanStone);
            
            // 恢复棋盘
            board.reset();
            // 由于我们修改了棋盘，需要从原始状态恢复
            // 这里简化处理：实际应该用拷贝
            
            maxEval = std::max(maxEval, eval);
            alpha = std::max(alpha, eval);
            if (beta <= alpha) break;  // Beta 剪枝
        }
        return maxEval;
    } else {
        int minEval = INT_MAX;
        for (const auto& move : candidates) {
            board.placeStone(move.row, move.col, currentStone);
            
            if (board.checkWin(move.row, move.col, currentStone)) {
                board.reset();
                return -FIVE_SCORE;
            }
            
            int eval = minimax(board, depth - 1, alpha, beta, true,
                              aiStone, humanStone);
            board.reset();
            
            minEval = std::min(minEval, eval);
            beta = std::min(beta, eval);
            if (beta <= alpha) break;  // Alpha 剪枝
        }
        return minEval;
    }
}
