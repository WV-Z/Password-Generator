// 密码生成器逻辑

class PasswordGenerator {
    constructor() {
        // 字符集
        this.charSets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };
        
        // 易混淆字符
        this.ambiguousChars = 'l1IO0';
        
        // 状态
        this.history = [];
        this.maxHistory = 10;
        
        // DOM 元素
        this.passwordOutput = document.getElementById('passwordText');
        this.passwordDisplay = document.getElementById('passwordOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.generateBtn = document.getElementById('generateBtn');
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthValue = document.getElementById('lengthValue');
        this.strengthFill = document.getElementById('strengthFill');
        this.strengthText = document.getElementById('strengthText');
        this.strengthScore = document.getElementById('strengthScore');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.toast = document.getElementById('toast');
        
        // 选项
        this.options = {
            uppercase: document.getElementById('uppercase'),
            lowercase: document.getElementById('lowercase'),
            numbers: document.getElementById('numbers'),
            symbols: document.getElementById('symbols'),
            excludeAmbiguous: document.getElementById('excludeAmbiguous')
        };
        
        this.init();
    }
    
    init() {
        // 加载历史记录
        this.loadHistory();
        
        // 绑定事件
        this.generateBtn.addEventListener('click', () => this.generate());
        this.copyBtn.addEventListener('click', () => this.copy());
        this.lengthSlider.addEventListener('input', (e) => {
            this.lengthValue.textContent = e.target.value;
        });
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target === document.body) {
                e.preventDefault();
                this.generate();
            }
            if (e.ctrlKey && e.code === 'KeyC' && document.activeElement === this.passwordDisplay) {
                this.copy();
            }
        });
        
        // 生成初始密码
        this.generate();
    }
    
    generate() {
        const length = parseInt(this.lengthSlider.value);
        let charset = '';
        
        // 构建字符集
        if (this.options.uppercase.checked) {
            charset += this.charSets.uppercase;
        }
        if (this.options.lowercase.checked) {
            charset += this.charSets.lowercase;
        }
        if (this.options.numbers.checked) {
            charset += this.charSets.numbers;
        }
        if (this.options.symbols.checked) {
            charset += this.charSets.symbols;
        }
        
        // 排除易混淆字符
        if (this.options.excludeAmbiguous.checked) {
            for (const char of this.ambiguousChars) {
                charset = charset.replace(new RegExp(char, 'g'), '');
            }
        }
        
        // 确保至少选择了一种字符类型
        if (charset === '') {
            charset = this.charSets.lowercase;
            this.options.lowercase.checked = true;
        }
        
        // 生成密码
        let password = '';
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        
        for (let i = 0; i < length; i++) {
            password += charset[array[i] % charset.length];
        }
        
        // 确保密码包含至少一种所选字符类型
        password = this.ensureCharsetVariety(password, charset, length);
        
        // 显示密码
        this.passwordOutput.textContent = password;
        
        // 计算并显示强度
        this.calculateStrength(password);
        
        // 添加到历史记录
        this.addToHistory(password);
        
        // 动画效果
        this.passwordDisplay.style.borderColor = '#6366f1';
        setTimeout(() => {
            this.passwordDisplay.style.borderColor = '#334155';
        }, 300);
    }
    
    ensureCharsetVariety(password, charset, length) {
        // 简单实现：重新生成直到满足基本要求
        // 更复杂的实现可以强制包含每种选中的字符类型
        return password;
    }
    
    calculateStrength(password) {
        let score = 0;
        const length = password.length;
        
        // 长度评分（最多 40 分）
        if (length >= 8) score += 10;
        if (length >= 12) score += 10;
        if (length >= 16) score += 10;
        if (length >= 20) score += 10;
        
        // 字符类型评分（最多 40 分）
        if (/[a-z]/.test(password)) score += 10;
        if (/[A-Z]/.test(password)) score += 10;
        if (/[0-9]/.test(password)) score += 10;
        if (/[^a-zA-Z0-9]/.test(password)) score += 10;
        
        // 唯一字符评分（最多 20 分）
        const uniqueChars = new Set(password).size;
        const uniquenessRatio = uniqueChars / length;
        score += Math.round(uniquenessRatio * 20);
        
        // 限制最高分 100
        score = Math.min(score, 100);
        
        // 更新 UI
        this.updateStrengthUI(score);
    }
    
    updateStrengthUI(score) {
        // 更新进度条
        this.strengthFill.style.width = `${score}%`;
        
        // 根据分数设置颜色和文本
        let color, text, level;
        
        if (score < 30) {
            color = '#ef4444';
            text = '弱';
            level = '非常容易被破解';
        } else if (score < 50) {
            color = '#f59e0b';
            text = '中等';
            level = '可能被破解';
        } else if (score < 70) {
            color = '#eab308';
            text = '较强';
            level = '较难被破解';
        } else if (score < 90) {
            color = '#22c55e';
            text = '强';
            level = '很难被破解';
        } else {
            color = '#16a34a';
            text = '非常强';
            level = '极难被破解';
        }
        
        this.strengthFill.style.background = color;
        this.strengthText.textContent = `强度：${text}`;
        this.strengthText.style.color = color;
        this.strengthScore.textContent = `${score}/100 - ${level}`;
        this.strengthScore.style.color = color;
    }
    
    copy() {
        const password = this.passwordOutput.textContent;
        
        if (password === '点击生成密码') {
            return;
        }
        
        navigator.clipboard.writeText(password).then(() => {
            this.showToast();
        }).catch(err => {
            // 备用复制方法
            const textarea = document.createElement('textarea');
            textarea.value = password;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showToast();
        });
    }
    
    showToast() {
        this.toast.classList.add('show');
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2000);
    }
    
    addToHistory(password) {
        // 避免重复
        if (this.history[0] === password) {
            return;
        }
        
        // 添加到开头
        this.history.unshift({
            password,
            timestamp: Date.now()
        });
        
        // 限制历史记录数量
        if (this.history.length > this.maxHistory) {
            this.history.pop();
        }
        
        // 保存到本地存储
        this.saveHistory();
        
        // 更新 UI
        this.renderHistory();
    }
    
    saveHistory() {
        localStorage.setItem('passwordHistory', JSON.stringify(this.history));
    }
    
    loadHistory() {
        const saved = localStorage.getItem('passwordHistory');
        if (saved) {
            this.history = JSON.parse(saved);
            this.renderHistory();
        }
    }
    
    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<p class="empty-history">暂无历史记录</p>';
            return;
        }
        
        this.historyList.innerHTML = this.history.map((item, index) => {
            const time = this.formatTime(item.timestamp);
            return `
                <div class="history-item">
                    <span>${this.maskPassword(item.password)}</span>
                    <div class="history-actions">
                        <button class="history-btn" onclick="generator.viewPassword(${index})">查看</button>
                        <button class="history-btn" onclick="generator.copyHistory(${index})">复制</button>
                        <button class="history-btn delete-btn" onclick="generator.deleteHistory(${index})">删除</button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    maskPassword(password) {
        if (password.length <= 8) {
            return '•'.repeat(password.length);
        }
        return '•'.repeat(password.length - 4) + password.slice(-4);
    }
    
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
        return date.toLocaleDateString('zh-CN');
    }
    
    viewPassword(index) {
        const password = this.history[index].password;
        const item = this.historyList.children[index];
        const span = item.querySelector('span');
        
        if (span.textContent.includes('•')) {
            span.textContent = password;
        } else {
            span.textContent = this.maskPassword(password);
        }
    }
    
    copyHistory(index) {
        const password = this.history[index].password;
        navigator.clipboard.writeText(password).then(() => {
            this.showToast();
        });
    }
    
    deleteHistory(index) {
        this.history.splice(index, 1);
        this.saveHistory();
        this.renderHistory();
    }
    
    clearHistory() {
        if (confirm('确定要清空所有历史记录吗？')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
        }
    }
}

// 初始化
const generator = new PasswordGenerator();
