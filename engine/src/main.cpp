#include <iostream>
#include <string>
#include "board.h"
#include "ai.h"

void printBoard(const Board& board) {
    std::cout << "  ";
    for (int c = 0; c < BOARD_SIZE; ++c) {
        std::cout << (c < 10 ? " " : "") << c << " ";
    }
    std::cout << "\n";
    
    for (int r = 0; r < BOARD_SIZE; ++r) {
        std::cout << (r < 10 ? " " : "") << r << " ";
        for (int c = 0; c < BOARD_SIZE; ++c) {
            Stone s = board.getStone(r, c);
            if (s == Stone::EMPTY) std::cout << " . ";
            else if (s == Stone::BLACK) std::cout << " ● ";
            else std::cout << " ○ ";
        }
        std::cout << "\n";
    }
}

int main() {
    std::cout << "=== GobangAI 五子棋 AI ===\n";
    std::cout << "你执黑 (●)，AI 执白 (○)\n";
    std::cout << "输入行列坐标落子，例如: 7 7\n\n";
    
    Board board;
    AI ai(3);  // 搜索深度 3
    
    printBoard(board);
    
    while (true) {
        int row, col;
        std::cout << "\n你的回合 (> ";
        std::cin >> row >> col;
        
        if (!board.isValidMove(row, col)) {
            std::cout << "无效位置，请重新输入！\n";
            continue;
        }
        
        board.placeStone(row, col, Stone::BLACK);
        printBoard(board);
        
        if (board.checkWin(row, col, Stone::BLACK)) {
            std::cout << "\n🎉 你赢了！\n";
            break;
        }
        
        if (board.isFull()) {
            std::cout << "\n平局！\n";
            break;
        }
        
        std::cout << "\nAI 思考中...\n";
        Position aiMove = ai.getBestMove(board, Stone::WHITE);
        board.placeStone(aiMove.row, aiMove.col, Stone::WHITE);
        
        std::cout << "AI 落子: (" << aiMove.row << ", " << aiMove.col << ")\n";
        printBoard(board);
        
        if (board.checkWin(aiMove.row, aiMove.col, Stone::WHITE)) {
            std::cout << "\n🤖 AI 赢了！\n";
            break;
        }
        
        if (board.isFull()) {
            std::cout << "\n平局！\n";
            break;
        }
    }
    
    return 0;
}
