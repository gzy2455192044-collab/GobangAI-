/**
 * GobangAI 复盘分析云函数
 * 
 * 功能：接收棋局数据，调用 AI 大模型生成复盘分析
 * 
 * 部署方式：
 * 1. 安装 cloudbase CLI: npm install -g @cloudbase/cli
 * 2. 登录: cloudbase login
 * 3. 部署: cloudbase functions:deploy analyze
 */

const cloud = require('wx-server-sdk');
cloud.init();

// 这里将来接入大模型 API（如 DeepSeek、GPT 等）
const AI_ANALYSIS_ENABLED = false;  // 设为 true 后启用大模型分析

/**
 * 生成分析提示词
 */
function buildPrompt(moves, boardSize = 15) {
    const moveList = moves.map((m, i) => {
        const player = i % 2 === 0 ? '黑(你)' : '白(AI)';
        return `第${Math.floor(i / 2) + 1}手: ${player} 落子 (${m.row}, ${m.col})`;
    }).join('\n');

    return `你是一个五子棋教练。请分析以下棋局：

棋盘大小：${boardSize}×${boardSize}
落子记录：
${moveList}

请从以下几个方面分析：
1. 开局阶段的布局是否合理
2. 中盘的攻防关键点
3. 是否存在错失的必胜/必防机会
4. 给玩家的改进建议

请用中文回答，简洁专业。`;
}

/**
 * 调用大模型 API（预留接口）
 */
async function callAIAnalysis(prompt) {
    if (!AI_ANALYSIS_ENABLED) {
        return null;
    }
    
    // TODO: 接入具体 AI API
    // 例如调用 DeepSeek / OpenAI / 腾讯混元 等
    throw new Error('AI analysis not yet configured');
}

/**
 * 本地规则分析（当大模型不可用时的降级方案）
 */
function localAnalysis(moves, board) {
    const analysis = [];
    const totalMoves = moves.length;
    
    // 统计基本信息
    const blackMoves = moves.filter((_, i) => i % 2 === 0).length;
    
    analysis.push(`📊 对局统计`);
    analysis.push(`总步数: ${totalMoves} 手`);
    analysis.push(`玩家(黑): ${blackMoves} 步, AI(白): ${totalMoves - blackMoves} 步`);
    analysis.push('');
    analysis.push('🔍 基础分析');
    
    if (totalMoves < 6) {
        analysis.push('对局刚开始，继续下才能看出更多信息。');
    } else {
        analysis.push(`进入中盘阶段（第 6 手之后），需要注意攻防转换。`);
    }
    
    analysis.push('');
    analysis.push('💡 通用建议');
    analysis.push('• 活三和冲四是五子棋最重要的进攻手段');
    analysis.push('• 防守时优先堵住对方的活三');
    analysis.push('• 控制棋盘中央区域更具优势');
    analysis.push('• 多思考对方下一步的最佳落点');
    
    return analysis.join('\n');
}

/**
 * 云函数入口
 */
exports.main = async (event, context) => {
    const { moves, board } = event;
    
    if (!moves || !Array.isArray(moves)) {
        return { code: -1, message: '参数错误：缺少 moves' };
    }
    
    try {
        // 优先尝试大模型分析
        let analysis;
        if (AI_ANALYSIS_ENABLED) {
            const prompt = buildPrompt(moves);
            analysis = await callAIAnalysis(prompt);
        }
        
        // 降级到本地分析
        if (!analysis) {
            analysis = localAnalysis(moves, board);
        }
        
        return {
            code: 0,
            data: {
                analysis,
                totalMoves: moves.length,
                isAIAnalysis: AI_ANALYSIS_ENABLED && analysis !== null
            }
        };
    } catch (err) {
        return {
            code: -1,
            message: err.message,
            data: {
                analysis: localAnalysis(moves, board),
                totalMoves: moves.length,
                isAIAnalysis: false
            }
        };
    }
};
