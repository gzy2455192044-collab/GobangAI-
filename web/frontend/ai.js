// ===== AI 引擎 (JavaScript) =====
// 简化版的 Minimax + Alpha-Beta，与 C++ 引擎逻辑一致
const AIEngine = {
    BOARD_SIZE: 15,
    EMPTY: 0,
    BLACK: 1,
    WHITE: 2,
    
    // 棋型评分
    SCORES: {
        FIVE: 1000000,
        OPEN_FOUR: 100000,
        HALF_FOUR: 10000,
        OPEN_THREE: 10000,
        HALF_THREE: 1000,
        OPEN_TWO: 1000,
        HALF_TWO: 100
    },
    
    getBestMove(board, aiStone, depth = 2) {
        const humanStone = aiStone === this.BLACK ? this.WHITE : this.BLACK;
        const candidates = this.generateMoves(board);
        
        if (candidates.length === 0) {
            return { row: 7, col: 7 };
        }
        
        let bestScore = -Infinity;
        let bestMove = candidates[0];
        
        for (const move of candidates) {
            board[move.row][move.col] = aiStone;
            
            if (this.checkWin(board, move.row, move.col, aiStone)) {
                board[move.row][move.col] = this.EMPTY;
                return move;
            }
            
            const score = this.minimax(board, depth - 1, -Infinity, Infinity, false, aiStone, humanStone);
            board[move.row][move.col] = this.EMPTY;
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }
        
        return bestMove;
    },
    
    minimax(board, depth, alpha, beta, isMaximizing, aiStone, humanStone) {
        if (depth === 0) {
            return this.evaluateBoard(board, aiStone);
        }
        
        const currentStone = isMaximizing ? aiStone : humanStone;
        const candidates = this.generateMoves(board);
        
        if (candidates.length === 0) {
            return this.evaluateBoard(board, aiStone);
        }
        
        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of candidates) {
                board[move.row][move.col] = aiStone;
                if (this.checkWin(board, move.row, move.col, aiStone)) {
                    board[move.row][move.col] = this.EMPTY;
                    return this.SCORES.FIVE;
                }
                board[move.row][move.col] = currentStone;
                
                const eval_score = this.minimax(board, depth - 1, alpha, beta, false, aiStone, humanStone);
                board[move.row][move.col] = this.EMPTY;
                
                maxEval = Math.max(maxEval, eval_score);
                alpha = Math.max(alpha, eval_score);
                if (beta <= alpha) break;
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of candidates) {
                board[move.row][move.col] = humanStone;
                if (this.checkWin(board, move.row, move.col, humanStone)) {
                    board[move.row][move.col] = this.EMPTY;
                    return -this.SCORES.FIVE;
                }
                board[move.row][move.col] = currentStone;
                
                const eval_score = this.minimax(board, depth - 1, alpha, beta, true, aiStone, humanStone);
                board[move.row][move.col] = this.EMPTY;
                
                minEval = Math.min(minEval, eval_score);
                beta = Math.min(beta, eval_score);
                if (beta <= alpha) break;
            }
            return minEval;
        }
    },
    
    generateMoves(board) {
        const moves = [];
        let hasStone = false;
        
        for (let r = 0; r < this.BOARD_SIZE; r++) {
            for (let c = 0; c < this.BOARD_SIZE; c++) {
                if (board[r][c] !== this.EMPTY) {
                    hasStone = true;
                    break;
                }
            }
            if (hasStone) break;
        }
        
        if (!hasStone) {
            return [{ row: 7, col: 7 }];
        }
        
        for (let r = 0; r < this.BOARD_SIZE; r++) {
            for (let c = 0; c < this.BOARD_SIZE; c++) {
                if (board[r][c] !== this.EMPTY) continue;
                
                let nearStone = false;
                for (let dr = -2; dr <= 2 && !nearStone; dr++) {
                    for (let dc = -2; dc <= 2 && !nearStone; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nr < this.BOARD_SIZE && nc >= 0 && nc < this.BOARD_SIZE) {
                            if (board[nr][nc] !== this.EMPTY) nearStone = true;
                        }
                    }
                }
                
                if (nearStone) {
                    const score = this.evaluatePosition(board, r, c, this.BLACK);
                    moves.push({ row: r, col: c, score });
                }
            }
        }
        
        moves.sort((a, b) => b.score - a.score);
        return moves.slice(0, 20);
    },
    
    analyzeLine(board, row, col, dr, dc, stone) {
        let count = 1;
        let openEnds = 0;
        
        // 正方向
        for (let i = 1; i <= 4; i++) {
            const nr = row + dr * i;
            const nc = col + dc * i;
            if (nr < 0 || nr >= this.BOARD_SIZE || nc < 0 || nc >= this.BOARD_SIZE) break;
            if (board[nr][nc] === stone) count++;
            else if (board[nr][nc] === this.EMPTY) { openEnds++; break; }
            else break;
        }
        
        // 反方向
        for (let i = 1; i <= 4; i++) {
            const nr = row - dr * i;
            const nc = col - dc * i;
            if (nr < 0 || nr >= this.BOARD_SIZE || nc < 0 || nc >= this.BOARD_SIZE) break;
            if (board[nr][nc] === stone) count++;
            else if (board[nr][nc] === this.EMPTY) { openEnds++; break; }
            else break;
        }
        
        return { count, openEnds };
    },
    
    patternScore(pattern) {
        if (pattern.count >= 5) return this.SCORES.FIVE;
        if (pattern.count === 4) {
            if (pattern.openEnds === 2) return this.SCORES.OPEN_FOUR;
            if (pattern.openEnds === 1) return this.SCORES.HALF_FOUR;
            return 0;
        }
        if (pattern.count === 3) {
            if (pattern.openEnds === 2) return this.SCORES.OPEN_THREE;
            if (pattern.openEnds === 1) return this.SCORES.HALF_THREE;
            return 0;
        }
        if (pattern.count === 2) {
            if (pattern.openEnds === 2) return this.SCORES.OPEN_TWO;
            if (pattern.openEnds === 1) return this.SCORES.HALF_TWO;
            return 0;
        }
        return 0;
    },
    
    evaluateBoard(board, player) {
        const opponent = player === this.BLACK ? this.WHITE : this.BLACK;
        let score = 0;
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        
        for (let r = 0; r < this.BOARD_SIZE; r++) {
            for (let c = 0; c < this.BOARD_SIZE; c++) {
                if (board[r][c] === this.EMPTY) continue;
                
                const currentStone = board[r][c];
                const sign = currentStone === player ? 1 : -1;
                
                for (const [dr, dc] of dirs) {
                    const pr = r - dr;
                    const pc = c - dc;
                    if (pr >= 0 && pr < this.BOARD_SIZE && pc >= 0 && pc < this.BOARD_SIZE) {
                        if (board[pr][pc] === currentStone) continue;
                    }
                    
                    const pattern = this.analyzeLine(board, r, c, dr, dc, currentStone);
                    score += sign * this.patternScore(pattern);
                }
            }
        }
        
        return score;
    },
    
    evaluatePosition(board, row, col, player) {
        const opponent = player === this.BLACK ? this.WHITE : this.BLACK;
        let score = 0;
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        
        for (const [dr, dc] of dirs) {
            const atkPattern = this.analyzeLine(board, row, col, dr, dc, player);
            score += this.patternScore(atkPattern) * 10;
            
            const defPattern = this.analyzeLine(board, row, col, dr, dc, opponent);
            score += this.patternScore(defPattern) * 9;
        }
        
        // 中心加成
        const centerDist = Math.abs(row - 7) + Math.abs(col - 7);
        score += (14 - centerDist) * 5;
        
        return score;
    },
    
    checkWin(board, row, col, stone) {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of dirs) {
            const pattern = this.analyzeLine(board, row, col, dr, dc, stone);
            if (pattern.count >= 5) return true;
        }
        return false;
    },
    
    // 获取棋盘分析（用于复盘功能）
    getAnalysis(board, moves) {
        const analysis = [];
        for (let i = 0; i < moves.length; i++) {
            const move = moves[i];
            const stone = (i % 2 === 0) ? this.BLACK : this.WHITE;
            const patterns = [];
            const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
            for (const [dr, dc] of dirs) {
                const p = this.analyzeLine(board, move.row, move.col, dr, dc, stone);
                patterns.push(p);
            }
            analysis.push({ move, stone, patterns });
        }
        return analysis;
    }
};
