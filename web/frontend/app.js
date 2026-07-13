// ===== 主应用逻辑 =====
const App = {
    board: [],
    currentPlayer: null,
    gameOver: false,
    moveHistory: [],
    isAIThinking: false,
    lastMove: null,
    
    // 棋局关键信息（用于复盘）
    boardStates: [],
    
    init() {
        // 先初始化渲染器
        BoardRenderer.init('boardCanvas');
        
        // 再初始化棋盘
        this.resetGame();
        
        // 事件绑定
        BoardRenderer.canvas.addEventListener('click', (e) => this.onBoardClick(e));
        document.getElementById('restartBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('undoBtn').addEventListener('click', () => this.undoMove());
        document.getElementById('analyzeBtn').addEventListener('click', () => this.analyzeGame());
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            document.getElementById('modalOverlay').classList.add('hidden');
        });
        
        window.addEventListener('resize', () => {
            this.render();
        });
        
        // 渲染初始棋盘
        this.render();
    },
    
    resetGame() {
        this.board = Array(15).fill(null).map(() => Array(15).fill(0));
        this.currentPlayer = AIEngine.BLACK;  // 玩家先手
        this.gameOver = false;
        this.moveHistory = [];
        this.boardStates = [];
        this.lastMove = null;
        this.isAIThinking = false;
        
        // 重置 UI
        document.getElementById('moveList').innerHTML = '<p class="hint">对局记录将显示在这里</p>';
        this.setStatus('你的回合 - 请落子');
        
        // 更新玩家指示
        document.getElementById('playerBlack').classList.add('active');
        document.getElementById('playerWhite').classList.remove('active');
        
        this.render();
    },
    
    render() {
        BoardRenderer.drawBoard();
        
        for (let r = 0; r < 15; r++) {
            for (let c = 0; c < 15; c++) {
                if (this.board[r][c] !== 0) {
                    const isBlack = this.board[r][c] === AIEngine.BLACK;
                    const isLast = this.lastMove && this.lastMove.row === r && this.lastMove.col === c;
                    BoardRenderer.drawStone(r, c, isBlack, isLast);
                }
            }
        }
    },
    
    setStatus(text) {
        document.getElementById('statusBar').textContent = text;
    },
    
    onBoardClick(e) {
        if (this.gameOver || this.isAIThinking || this.currentPlayer !== AIEngine.BLACK) return;
        
        const pos = BoardRenderer.getBoardCoordinate(e.clientX, e.clientY);
        if (!pos) return;
        
        const { row, col } = pos;
        if (this.board[row][col] !== 0) return;
        
        this.makeMove(row, col, AIEngine.BLACK);
    },
    
    makeMove(row, col, stone) {
        // 保存状态用于复盘
        this.boardStates.push(JSON.parse(JSON.stringify(this.board)));
        
        this.board[row][col] = stone;
        this.lastMove = { row, col };
        this.moveHistory.push({ row, col, stone });
        
        this.render();
        
        // 更新落子记录
        this.updateMoveList();
        
        // 检查胜负
        if (AIEngine.checkWin(this.board, row, col, stone)) {
            const winner = stone === AIEngine.BLACK ? '你' : 'AI';
            this.setStatus(`🎉 ${winner} 获胜！`);
            this.gameOver = true;
            
            // 更新活跃指示
            document.getElementById('playerBlack').classList.remove('active');
            document.getElementById('playerWhite').classList.remove('active');
            return;
        }
        
        if (this.isBoardFull()) {
            this.setStatus('平局！');
            this.gameOver = true;
            return;
        }
        
        // 切换玩家
        this.currentPlayer = (stone === AIEngine.BLACK) ? AIEngine.WHITE : AIEngine.BLACK;
        
        // 更新活跃指示
        if (this.currentPlayer === AIEngine.BLACK) {
            document.getElementById('playerBlack').classList.add('active');
            document.getElementById('playerWhite').classList.remove('active');
        } else {
            document.getElementById('playerBlack').classList.remove('active');
            document.getElementById('playerWhite').classList.add('active');
        }
        
        // AI 回合
        if (this.currentPlayer === AIEngine.WHITE && !this.gameOver) {
            this.aiTurn();
        }
    },
    
    aiTurn() {
        this.isAIThinking = true;
        this.setStatus('AI 思考中...');
        
        // 用 setTimeout 让 UI 先更新
        setTimeout(() => {
            const depth = parseInt(document.getElementById('depthSelect').value);
            const move = AIEngine.getBestMove(this.board, AIEngine.WHITE, depth);
            this.isAIThinking = false;
            this.makeMove(move.row, move.col, AIEngine.WHITE);
            
            if (!this.gameOver) {
                this.setStatus('你的回合 - 请落子');
            }
        }, 300);
    },
    
    undoMove() {
        if (this.moveHistory.length < 2 || this.isAIThinking || this.gameOver) return;
        
        // 悔两步（AI 的一步 + 玩家的一步）
        this.moveHistory.pop();
        this.moveHistory.pop();
        this.boardStates.pop();
        this.boardStates.pop();
        
        // 从保存的状态恢复
        this.board = this.boardStates.length > 0 
            ? JSON.parse(JSON.stringify(this.boardStates[this.boardStates.length - 1]))
            : Array(15).fill(null).map(() => Array(15).fill(0));
        
        this.currentPlayer = AIEngine.BLACK;
        this.lastMove = this.moveHistory.length > 0 ? this.moveHistory[this.moveHistory.length - 1] : null;
        
        this.render();
        this.updateMoveList();
        this.setStatus('已悔棋 - 你的回合');
        
        document.getElementById('playerBlack').classList.add('active');
        document.getElementById('playerWhite').classList.remove('active');
    },
    
    updateMoveList() {
        const list = document.getElementById('moveList');
        list.innerHTML = '';
        
        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const black = this.moveHistory[i];
            const white = this.moveHistory[i + 1];
            const stepNum = Math.floor(i / 2) + 1;
            
            let text = `第 ${stepNum} 手: 你 (${black.row}, ${black.col})`;
            if (white) {
                text += ` | AI (${white.row}, ${white.col})`;
            }
            
            const p = document.createElement('p');
            p.className = white ? 'move-black' : 'move-white';
            p.textContent = text;
            list.appendChild(p);
        }
        
        list.scrollTop = list.scrollHeight;
    },
    
    isBoardFull() {
        for (let r = 0; r < 15; r++) {
            for (let c = 0; c < 15; c++) {
                if (this.board[r][c] === 0) return false;
            }
        }
        return true;
    },
    
    async analyzeGame() {
        if (this.moveHistory.length === 0) return;
        
        const modal = document.getElementById('modalOverlay');
        const content = document.getElementById('analysisContent');
        modal.classList.remove('hidden');
        content.innerHTML = '<div class="loading">AI 正在分析棋局...</div>';
        
        // 构建棋局信息
        const blackMoves = [];
        const whiteMoves = [];
        for (let i = 0; i < this.moveHistory.length; i++) {
            const m = this.moveHistory[i];
            if (m.stone === AIEngine.BLACK) {
                blackMoves.push(`(${m.row},${m.col})`);
            } else {
                whiteMoves.push(`(${m.row},${m.col})`);
            }
        }
        
        // 生成分析文本
        setTimeout(() => {
            let analysis = this.generateAnalysis();
            content.innerHTML = analysis;
        }, 500);
    },
    
    generateAnalysis() {
        if (this.moveHistory.length === 0) return '<p>暂无对局记录</p>';
        
        const totalMoves = this.moveHistory.length;
        const blackMoves = this.moveHistory.filter(m => m.stone === AIEngine.BLACK).length;
        
        let html = `
            <div class="analysis-stats">
                <p><strong>📊 对局统计</strong></p>
                <p>总步数: ${totalMoves} 手</p>
                <p>你先手: 共 ${blackMoves} 步</p>
                <p>AI 后手: 共 ${totalMoves - blackMoves} 步</p>
                <hr>
                <p><strong>🔍 关键分析</strong></p>
        `;
        
        // 模拟分析几个关键点
        if (totalMoves >= 4) {
            html += `<p>开局阶段: 前 3 手布局合理，控制中心区域。</p>`;
        }
        if (totalMoves >= 8) {
            html += `<p>中盘阶段: 需要关注双活三和冲四的攻防转换。</p>`;
        }
        
        html += `
                <hr>
                <p><strong>💡 建议</strong></p>
                <p>• 多利用活三制造进攻机会</p>
                <p>• 注意防守对方的冲四</p>
                <p>• 控制中央区域更有优势</p>
                <p style="margin-top:12px;color:#888;font-size:0.85em">⚡ 后续将接入大模型 API 实现智能分析</p>
            </div>
        `;
        
        return html;
    }
};

// 页面加载完成后启动
document.addEventListener('DOMContentLoaded', () => App.init());
