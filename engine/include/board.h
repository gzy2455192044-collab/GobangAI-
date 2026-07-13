#ifndef BOARD_H
#define BOARD_H

#include <vector>
#include <cstdint>

const int BOARD_SIZE = 15;

enum class Stone : uint8_t {
    EMPTY = 0,
    BLACK = 1,
    WHITE = 2
};

struct Position {
    int row;
    int col;
};

class Board {
public:
    Board();
    
    void reset();
    bool placeStone(int row, int col, Stone stone);
    Stone getStone(int row, int col) const;
    bool isValidMove(int row, int col) const;
    
    // 检查指定玩家是否获胜
    bool checkWin(int row, int col, Stone stone) const;
    
    // 检查棋盘是否已满（平局）
    bool isFull() const;
    
    // 获取当前棋盘状态
    const std::vector<std::vector<Stone>>& getGrid() const;
    
    // 获取指定位置四个方向的连续棋子数
    int countDirection(int row, int col, int dr, int dc, Stone stone) const;

private:
    std::vector<std::vector<Stone>> grid;
    
    // 检查以 (row, col) 为中心的八个方向
    bool checkDirection(int row, int col, int dr, int dc, Stone stone) const;
};

#endif // BOARD_H
