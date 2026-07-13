#ifndef AI_H
#define AI_H

#include "board.h"
#include <vector>
#include <utility>

struct MoveScore {
    int row;
    int col;
    int score;
};

class AI {
public:
    AI(int depth = 3);
    
    // 获取最佳走法
    Position getBestMove(const Board& board, Stone aiStone);
    
    // 设置搜索深度
    void setDepth(int depth);

private:
    int maxDepth;
    
    // Minimax + Alpha-Beta 剪枝
    int minimax(Board& board, int depth, int alpha, int beta, bool isMaximizing, 
                Stone aiStone, Stone humanStone);
    
    // 生成候选走法（只考虑已有棋子附近的空位）
    std::vector<Position> generateMoves(const Board& board);
    
    // 走法排序（提高剪枝效率）
    void sortMoves(std::vector<MoveScore>& moves);
};

#endif // AI_H
