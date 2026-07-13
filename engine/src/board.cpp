#include "board.h"

Board::Board() : grid(BOARD_SIZE, std::vector<Stone>(BOARD_SIZE, Stone::EMPTY)) {}

void Board::reset() {
    for (auto& row : grid) {
        std::fill(row.begin(), row.end(), Stone::EMPTY);
    }
}

bool Board::placeStone(int row, int col, Stone stone) {
    if (!isValidMove(row, col)) return false;
    grid[row][col] = stone;
    return true;
}

Stone Board::getStone(int row, int col) const {
    return grid[row][col];
}

bool Board::isValidMove(int row, int col) const {
    return row >= 0 && row < BOARD_SIZE &&
           col >= 0 && col < BOARD_SIZE &&
           grid[row][col] == Stone::EMPTY;
}

bool Board::isFull() const {
    for (int r = 0; r < BOARD_SIZE; ++r) {
        for (int c = 0; c < BOARD_SIZE; ++c) {
            if (grid[r][c] == Stone::EMPTY) return false;
        }
    }
    return true;
}

const std::vector<std::vector<Stone>>& Board::getGrid() const {
    return grid;
}

bool Board::checkDirection(int row, int col, int dr, int dc, Stone stone) const {
    int count = 1;
    // 正方向
    for (int i = 1; i < 5; ++i) {
        int nr = row + dr * i;
        int nc = col + dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (grid[nr][nc] != stone) break;
        ++count;
    }
    // 反方向
    for (int i = 1; i < 5; ++i) {
        int nr = row - dr * i;
        int nc = col - dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (grid[nr][nc] != stone) break;
        ++count;
    }
    return count >= 5;
}

bool Board::checkWin(int row, int col, Stone stone) const {
    // 四个方向：水平、垂直、主对角线、副对角线
    const int directions[4][2] = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
    for (const auto& dir : directions) {
        if (checkDirection(row, col, dir[0], dir[1], stone)) {
            return true;
        }
    }
    return false;
}

int Board::countDirection(int row, int col, int dr, int dc, Stone stone) const {
    int count = 1;
    // 正方向
    for (int i = 1; i < 5; ++i) {
        int nr = row + dr * i;
        int nc = col + dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (grid[nr][nc] != stone) break;
        ++count;
    }
    // 反方向
    for (int i = 1; i < 5; ++i) {
        int nr = row - dr * i;
        int nc = col - dc * i;
        if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
        if (grid[nr][nc] != stone) break;
        ++count;
    }
    return count;
}
