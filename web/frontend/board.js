// ===== 棋盘渲染模块 =====
const BoardRenderer = {
    canvas: null,
    ctx: null,
    size: 15,
    cellSize: 0,
    padding: 30,
    boardPixelSize: 0,
    
    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        return this;
    },
    
    resize() {
        const maxWidth = Math.min(window.innerWidth - 420, 480);
        const size = Math.max(360, Math.min(maxWidth, 480));
        this.canvas.width = size;
        this.canvas.height = size;
        this.boardPixelSize = size - this.padding * 2;
        this.cellSize = this.boardPixelSize / (this.size - 1);
    },
    
    drawBoard() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        // 背景
        ctx.fillStyle = '#dcb35c';
        ctx.fillRect(0, 0, w, h);
        
        // 网格线
        ctx.strokeStyle = '#8b6914';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < this.size; i++) {
            const x = this.padding + i * this.cellSize;
            const y = this.padding + i * this.cellSize;
            
            ctx.beginPath();
            ctx.moveTo(this.padding, y);
            ctx.lineTo(this.padding + this.boardPixelSize, y);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(x, this.padding);
            ctx.lineTo(x, this.padding + this.boardPixelSize);
            ctx.stroke();
        }
        
        // 星位（天元 & 四角星）
        const starPoints = [
            [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]
        ];
        ctx.fillStyle = '#8b6914';
        for (const [r, c] of starPoints) {
            const x = this.padding + c * this.cellSize;
            const y = this.padding + r * this.cellSize;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    drawStone(row, col, isBlack, isLastMove = false) {
        const ctx = this.ctx;
        const x = this.padding + col * this.cellSize;
        const y = this.padding + row * this.cellSize;
        const radius = this.cellSize * 0.42;
        
        // 阴影
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // 棋子
        const gradient = ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, radius * 0.1,
            x, y, radius
        );
        
        if (isBlack) {
            gradient.addColorStop(0, '#555');
            gradient.addColorStop(1, '#111');
        } else {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#bbbbbb');
        }
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // 最后一步标记
        if (isLastMove) {
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    getBoardCoordinate(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        
        const col = Math.round((x - this.padding) / this.cellSize);
        const row = Math.round((y - this.padding) / this.cellSize);
        
        if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
            return null;
        }
        
        return { row, col };
    }
};
