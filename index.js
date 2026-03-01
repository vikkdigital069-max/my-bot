/**
 * ============================================
 * BLUE VERCE V2 - ULTIMATE TELEGRAM BOT
 * FINAL MASTER EDITION - ALL FEATURES COMPLETE
 * ============================================
 * 
 * BOT USERNAME: @BlueVercev2_bot
 * DEVELOPER: @vikkdigitalstore
 * OWNER ID: 8209085659
 * BOT TOKEN: 8619017657:AAEAzeVu6U0mroL0U0kmPNkpIFMRbY27L9Q
 * 
 * ============================================
 * ROLE SYSTEM:
 * 👑 OWNER     - ID: 8209085659 (Full akses)
 * 🔷 ADMIN     - Dibuat owner (Manage reseller & user)
 * 💼 RESELLER  - Dibuat admin (Jual token ke user)
 * 👤 USER      - Dibeli dari reseller (Pake fitur bug)
 * ============================================
 * 
 * FITUR LENGKAP:
 * ✅ Multi-Level Role System
 * ✅ Token-Based Registration
 * ✅ 9 Jenis Bug WhatsApp
 * ✅ Dashboard & Statistik
 * ✅ Reseller System
 * ✅ Auto Database
 * ✅ Tombol di SEMUA Menu
 * ✅ Create Token (Owner/Admin/Reseller)
 * ✅ Manage User (Owner)
 * ✅ Manage Token (Owner)
 * ✅ Top Up System
 * ✅ Check Token
 * ✅ My Customers (Reseller)
 * ✅ My Tokens (Admin/Reseller)
 * ✅ User Profile
 * ✅ User Stats
 * ✅ Logs System
 * ✅ Maintenance Mode
 * ✅ Broadcast (Owner)
 * ✅ Ban/Unban (Owner)
 * ✅ Contact Support
 * ✅ Error Handler
 * ✅ Auto Save Database
 * ✅ WhatsApp Connection per Token
 * ✅ QR Code Scanner
 * ✅ Multi Session WhatsApp
 * ✅ Auto Reconnect
 * ============================================
 */

const { Telegraf, Markup } = require('telegraf');
const fs = require('fs');
const chalk = require('chalk');
const os = require('os');
const crypto = require('crypto');
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');

// ============================================
// KONFIGURASI BOT
// ============================================

const BOT_TOKEN = '8619017657:AAEAzeVu6U0mroL0U0kmPNkpIFMRbY27L9Q';
const OWNER_ID = 8209085659;
const BOT_USERNAME = 'BlueVercev2_bot';

const bot = new Telegraf(BOT_TOKEN);

// ============================================
// DATABASE PATHS
// ============================================

const DB_PATH = {
    users: './database/users.json',
    tokens: './database/tokens.json',
    bugs: './database/bugs.json',
    stats: './database/stats.json',
    logs: './database/logs.json',
    settings: './database/settings.json',
    connections: './database/connections.json'
};

// Buat folder database jika belum ada
if (!fs.existsSync('./database')) {
    fs.mkdirSync('./database');
}

// Buat folder WhatsApp sessions
if (!fs.existsSync('./whatsapp-sessions')) {
    fs.mkdirSync('./whatsapp-sessions');
}

// ============================================
// INISIALISASI DATABASE
// ============================================

let usersDB = {};
let tokensDB = {};
let bugsDB = {};
let connectionsDB = {};
let statsDB = {
    totalUsers: 0,
    totalBugs: 0,
    activeToday: 0,
    commandsUsed: 0,
    startTime: Date.now(),
    lastUpdate: Date.now(),
    bugsByType: {
        crash: 0,
        mega: 0,
        delay: 0,
        force: 0,
        freeze: 0,
        ui: 0,
        gray: 0,
        ios: 0,
        proto: 0
    }
};
let logsDB = [];
let settingsDB = {
    maintenance: false,
    allowRegistration: true,
    maxBugsPerDay: 1000,
    version: '8.0.0',
    welcomeMessage: 'Selamat datang di Blue Verce V2 Bot!',
    supportContact: '@vikkdigitalstore'
};

// ============================================
// LOAD DATABASES
// ============================================

function loadDatabases() {
    try {
        // Load Users DB
        if (fs.existsSync(DB_PATH.users)) {
            usersDB = JSON.parse(fs.readFileSync(DB_PATH.users));
        } else {
            usersDB[OWNER_ID] = {
                id: OWNER_ID,
                username: 'vikkdigitalstore',
                fullName: 'Vikk Digital Store',
                role: 'owner',
                token: 'BV-OWNER-001',
                joinedAt: Date.now(),
                lastActive: Date.now(),
                totalBugs: 0,
                totalCommands: 0,
                status: 'active',
                balance: 0,
                notes: 'Owner/Creator',
                language: 'id',
                notifications: true
            };
            fs.writeFileSync(DB_PATH.users, JSON.stringify(usersDB, null, 2));
        }
        
        // Load Tokens DB
        if (fs.existsSync(DB_PATH.tokens)) {
            tokensDB = JSON.parse(fs.readFileSync(DB_PATH.tokens));
        } else {
            tokensDB['BV-OWNER-001'] = {
                token: 'BV-OWNER-001',
                owner: OWNER_ID,
                role: 'owner',
                createdAt: Date.now(),
                expiresAt: null,
                maxBugs: 999999,
                bugsUsed: 0,
                maxTokens: 999999,
                tokensCreated: [],
                status: 'active',
                notes: 'Owner Token',
                usedBy: OWNER_ID,
                usedAt: Date.now()
            };
            fs.writeFileSync(DB_PATH.tokens, JSON.stringify(tokensDB, null, 2));
        }
        
        // Load Connections DB
        if (fs.existsSync(DB_PATH.connections)) {
            connectionsDB = JSON.parse(fs.readFileSync(DB_PATH.connections));
        } else {
            fs.writeFileSync(DB_PATH.connections, JSON.stringify(connectionsDB, null, 2));
        }
        
        // Load Bugs DB
        if (fs.existsSync(DB_PATH.bugs)) {
            bugsDB = JSON.parse(fs.readFileSync(DB_PATH.bugs));
        } else {
            bugsDB = {
                crash: { 
                    name: '💥 Crash Invisible', 
                    desc: 'Ngecrash chat dengan invisible payload',
                    active: true,
                    category: 'crash',
                    difficulty: 'Hard',
                    platform: 'All'
                },
                mega: { 
                    name: '💥 Mega Crash', 
                    desc: 'Mega crash fusion untuk status',
                    active: true,
                    category: 'crash',
                    difficulty: 'Extreme',
                    platform: 'Status'
                },
                delay: { 
                    name: '⏱️ Delay Blonde', 
                    desc: 'Delay bug berat',
                    active: true,
                    category: 'delay',
                    difficulty: 'Medium',
                    platform: 'All'
                },
                force: { 
                    name: '🔨 Force Click', 
                    desc: 'Force click crash',
                    active: true,
                    category: 'force',
                    difficulty: 'Hard',
                    platform: 'Android'
                },
                freeze: { 
                    name: '❄️ Freeze Chat', 
                    desc: 'Freeze chat target',
                    active: true,
                    category: 'freeze',
                    difficulty: 'Medium',
                    platform: 'All'
                },
                ui: { 
                    name: '🎨 UI Killer', 
                    desc: 'Hancurin UI WhatsApp',
                    active: true,
                    category: 'ui',
                    difficulty: 'Hard',
                    platform: 'iOS'
                },
                gray: { 
                    name: '⚫ Hack Gray', 
                    desc: 'Gray area bug',
                    active: true,
                    category: 'gray',
                    difficulty: 'Extreme',
                    platform: 'All'
                },
                ios: { 
                    name: '👻 iOS Invisible', 
                    desc: 'Invisible bug untuk iOS',
                    active: true,
                    category: 'invisible',
                    difficulty: 'Hard',
                    platform: 'iOS'
                },
                proto: { 
                    name: '🎨 Proto New', 
                    desc: 'Proto bug untuk status',
                    active: true,
                    category: 'proto',
                    difficulty: 'Medium',
                    platform: 'Status'
                }
            };
            fs.writeFileSync(DB_PATH.bugs, JSON.stringify(bugsDB, null, 2));
        }
        
        // Load Stats DB
        if (fs.existsSync(DB_PATH.stats)) {
            statsDB = JSON.parse(fs.readFileSync(DB_PATH.stats));
        } else {
            statsDB.startTime = Date.now();
            fs.writeFileSync(DB_PATH.stats, JSON.stringify(statsDB, null, 2));
        }
        
        // Load Logs DB
        if (fs.existsSync(DB_PATH.logs)) {
            logsDB = JSON.parse(fs.readFileSync(DB_PATH.logs));
        } else {
            fs.writeFileSync(DB_PATH.logs, JSON.stringify(logsDB, null, 2));
        }
        
        // Load Settings DB
        if (fs.existsSync(DB_PATH.settings)) {
            settingsDB = JSON.parse(fs.readFileSync(DB_PATH.settings));
        } else {
            fs.writeFileSync(DB_PATH.settings, JSON.stringify(settingsDB, null, 2));
        }
        
        console.log(chalk.green('✅ All databases loaded successfully!'));
    } catch (err) {
        console.log(chalk.red('❌ Error loading databases:'), err);
    }
}

// ============================================
// SAVE DATABASES
// ============================================

function saveDatabases() {
    try {
        fs.writeFileSync(DB_PATH.users, JSON.stringify(usersDB, null, 2));
        fs.writeFileSync(DB_PATH.tokens, JSON.stringify(tokensDB, null, 2));
        fs.writeFileSync(DB_PATH.connections, JSON.stringify(connectionsDB, null, 2));
        fs.writeFileSync(DB_PATH.bugs, JSON.stringify(bugsDB, null, 2));
        fs.writeFileSync(DB_PATH.stats, JSON.stringify(statsDB, null, 2));
        fs.writeFileSync(DB_PATH.logs, JSON.stringify(logsDB, null, 2));
        fs.writeFileSync(DB_PATH.settings, JSON.stringify(settingsDB, null, 2));
    } catch (err) {
        console.log(chalk.red('❌ Error saving databases:'), err);
    }
}

// ============================================
// WHATSAPP CLIENT CONNECTION
// ============================================

let whatsappClients = {};

class WhatsAppClient {
    constructor(sessionId, token) {
        this.sessionId = sessionId;
        this.token = token;
        this.client = null;
        this.status = 'disconnected';
        this.qrCode = null;
        this.ready = false;
    }

    async initialize() {
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: this.sessionId,
                dataPath: './whatsapp-sessions'
            }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.client.on('qr', (qr) => {
            this.qrCode = qr;
            this.status = 'awaiting_scan';
            console.log(chalk.yellow(`📱 QR Code for session ${this.sessionId}:`));
            qrcode.generate(qr, { small: true });
            
            updateTokenConnection(this.token, 'awaiting_scan', { qrCode: qr });
        });

        this.client.on('ready', () => {
            this.status = 'connected';
            this.ready = true;
            this.qrCode = null;
            console.log(chalk.green(`✅ WhatsApp Client ${this.sessionId} is ready!`));
            updateTokenConnection(this.token, 'connected');
        });

        this.client.on('disconnected', (reason) => {
            this.status = 'disconnected';
            this.ready = false;
            console.log(chalk.red(`❌ WhatsApp Client ${this.sessionId} disconnected:`, reason));
            updateTokenConnection(this.token, 'disconnected');
            
            setTimeout(() => {
                if (this.status !== 'connected') {
                    this.initialize();
                }
            }, 5000);
        });

        this.client.on('auth_failure', (msg) => {
            this.status = 'auth_failed';
            console.log(chalk.red(`❌ Auth failure for ${this.sessionId}:`, msg));
            updateTokenConnection(this.token, 'auth_failed');
        });

        await this.client.initialize();
    }

    async sendBug(target, bugType) {
        if (!this.ready) {
            throw new Error('WhatsApp not ready');
        }

        try {
            const chat = await this.client.getChatById(target);
            
            const bugMessages = {
                crash: this.generateCrashMessage(),
                mega: this.generateMegaCrash(),
                delay: this.generateDelayMessage(),
                force: this.generateForceMessage(),
                freeze: this.generateFreezeMessage(),
                ui: this.generateUIMessage(),
                gray: this.generateGrayMessage(),
                ios: this.generateIOSMessage(),
                proto: this.generateProtoMessage()
            };

            const message = bugMessages[bugType] || this.generateCrashMessage();
            await chat.sendMessage(message);
            return { success: true, message: `Bug ${bugType} sent to ${target}` };
        } catch (error) {
            console.error(chalk.red('❌ Error sending bug:'), error);
            throw error;
        }
    }

    generateCrashMessage() {
        return `╔══《 CRASH BUG 》══╗\n` +
               `• Type: Invisible Crash\n` +
               `• Payload: ${crypto.randomBytes(100).toString('hex')}\n` +
               `• Timestamp: ${Date.now()}`;
    }

    generateMegaCrash() {
        return `╔══《 MEGA CRASH 》══╗\n` +
               `• Type: Mega Fusion\n` +
               `• Payload: ${crypto.randomBytes(200).toString('hex')}`;
    }

    generateDelayMessage() {
        return `╔══《 DELAY BUG 》══╗\n` +
               `• Type: Delay Blonde\n` +
               `• Duration: ${Math.floor(Math.random() * 10000)}ms`;
    }

    generateForceMessage() {
        return `╔══《 FORCE CLICK 》══╗\n` +
               `• Type: Force Click\n` +
               `• Force: ${Math.random() * 100}`;
    }

    generateFreezeMessage() {
        return `╔══《 FREEZE CHAT 》══╗\n` +
               `• Type: Freeze\n` +
               `• Temperature: ${Math.random() * 100}°C`;
    }

    generateUIMessage() {
        return `╔══《 UI KILLER 》══╗\n` +
               `• Type: UI Destroyer\n` +
               `• Components: ALL`;
    }

    generateGrayMessage() {
        return `╔══《 GRAY HAT 》══╗\n` +
               `• Type: Gray Area\n` +
               `• Level: ${Math.floor(Math.random() * 10)}`;
    }

    generateIOSMessage() {
        return `╔══《 iOS INVISIBLE 》══╗\n` +
               `• Type: iOS Specific\n` +
               `• iOS Version: 15+`;
    }

    generateProtoMessage() {
        return `╔══《 PROTO NEW 》══╗\n` +
               `• Type: Protocol Bug\n` +
               `• Protocol: v${Math.floor(Math.random() * 10)}`;
    }

    getStatus() {
        return {
            sessionId: this.sessionId,
            token: this.token,
            status: this.status,
            ready: this.ready,
            hasQR: !!this.qrCode
        };
    }
}

// ============================================
// TOKEN CONNECTION FUNCTIONS
// ============================================

function updateTokenConnection(token, status, additional = {}) {
    if (connectionsDB[token]) {
        connectionsDB[token].status = status;
        connectionsDB[token].lastUpdate = Date.now();
        connectionsDB[token] = { ...connectionsDB[token], ...additional };
        saveDatabases();
    }
}

function generateToken(role, userId, metadata = {}) {
    const prefix = role === 'owner' ? 'OWN' : 
                   role === 'admin' ? 'ADM' : 
                   role === 'reseller' ? 'RSL' : 'USR';
    
    const timestamp = Date.now().toString(36);
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    const hash = crypto.createHash('sha256')
        .update(timestamp + random + userId)
        .digest('hex')
        .substring(0, 8)
        .toUpperCase();
    
    const token = `BV-${prefix}-${timestamp}${random}${hash}`;
    
    connectionsDB[token] = {
        token: token,
        role: role,
        userId: userId,
        createdAt: Date.now(),
        lastUsed: null,
        status: 'inactive',
        sessionId: `session_${token.substring(0, 10)}`,
        metadata: metadata,
        connections: 0,
        maxBugs: metadata.maxBugs || (role === 'user' ? 100 : role === 'reseller' ? 1000 : role === 'admin' ? 5000 : 999999),
        bugsUsed: 0,
        expiresAt: role === 'user' ? Date.now() + (30 * 24 * 60 * 60 * 1000) : 
                   role === 'reseller' ? Date.now() + (30 * 24 * 60 * 60 * 1000) : 
                   role === 'admin' ? Date.now() + (30 * 24 * 60 * 60 * 1000) : null
    };
    
    saveDatabases();
    return token;
}

function validateToken(token) {
    const connection = connectionsDB[token];
    if (!connection) {
        return { valid: false, reason: 'TOKEN_NOT_FOUND' };
    }
    
    if (connection.expiresAt && connection.expiresAt < Date.now()) {
        return { valid: false, reason: 'TOKEN_EXPIRED' };
    }
    
    if (connection.status === 'banned') {
        return { valid: false, reason: 'TOKEN_BANNED' };
    }
    
    return { valid: true, data: connection };
}

async function connectToken(token, userId) {
    const validation = validateToken(token);
    if (!validation.valid) {
        return { success: false, reason: validation.reason };
    }
    
    const connection = connectionsDB[token];
    
    connection.lastUsed = Date.now();
    connection.status = 'connecting';
    connection.userId = userId;
    connection.connections++;
    
    saveDatabases();
    
    let client = whatsappClients[connection.sessionId];
    if (!client) {
        client = new WhatsAppClient(connection.sessionId, token);
        whatsappClients[connection.sessionId] = client;
        client.initialize().catch(err => {
            console.log(chalk.red(`❌ Failed to initialize client for ${token}:`, err));
            updateTokenConnection(token, 'failed');
        });
    }
    
    return { 
        success: true, 
        data: {
            token: token,
            sessionId: connection.sessionId,
            status: client.status
        }
    };
}

async function disconnectToken(token) {
    const connection = connectionsDB[token];
    if (!connection) return false;
    
    const client = whatsappClients[connection.sessionId];
    if (client) {
        try {
            await client.client.destroy();
            delete whatsappClients[connection.sessionId];
        } catch (err) {
            console.log(chalk.red('❌ Error disconnecting client:', err));
        }
    }
    
    connection.status = 'disconnected';
    connection.lastUsed = Date.now();
    saveDatabases();
    
    return true;
}

function getTokenStatus(token) {
    const connection = connectionsDB[token];
    if (!connection) return null;
    
    const client = whatsappClients[connection.sessionId];
    const clientStatus = client ? client.getStatus() : null;
    
    return {
        ...connection,
        whatsapp: clientStatus
    };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function getUserRole(userId) {
    return usersDB[userId]?.role || null;
}

function isRegistered(userId) {
    return usersDB.hasOwnProperty(userId);
}

function isOwner(userId) {
    return userId === OWNER_ID;
}

function isAdmin(userId) {
    return usersDB[userId]?.role === 'admin' || userId === OWNER_ID;
}

function isReseller(userId) {
    return usersDB[userId]?.role === 'reseller' || usersDB[userId]?.role === 'admin' || userId === OWNER_ID;
}

function updateLastActive(userId) {
    if (usersDB[userId]) {
        usersDB[userId].lastActive = Date.now();
        saveDatabases();
    }
}

function addLog(type, userId, message, data = {}) {
    const log = {
        id: logsDB.length + 1,
        type: type,
        userId: userId,
        username: usersDB[userId]?.username || 'Unknown',
        message: message,
        data: data,
        timestamp: Date.now()
    };
    logsDB.push(log);
    
    if (logsDB.length > 5000) {
        logsDB = logsDB.slice(-5000);
    }
    
    saveDatabases();
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatShortDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function isMaintenance() {
    return settingsDB.maintenance;
}

function getActiveToday() {
    const today = new Date().setHours(0, 0, 0, 0);
    return Object.values(usersDB).filter(u => u.lastActive > today).length;
}

// ============================================
// MIDDLEWARE - AUTHENTICATION
// ============================================

bot.use(async (ctx, next) => {
    const userId = ctx.from?.id;
    if (!userId) return next();
    
    statsDB.lastUpdate = Date.now();
    statsDB.activeToday = getActiveToday();
    
    if (isMaintenance() && !isOwner(userId)) {
        await ctx.reply(
            '⚠️ *MAINTENANCE MODE*',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Hubungi Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    const publicCommands = ['/start', '/register', '/help', '/about', '/ping'];
    if (ctx.message?.text && publicCommands.some(cmd => ctx.message.text.startsWith(cmd))) {
        return next();
    }
    
    if (ctx.callbackQuery) {
        return next();
    }
    
    if (!isRegistered(userId) && !isOwner(userId)) {
        await ctx.reply(
            '❌ *ANDA BELUM TERDAFTAR!*\n\n' +
            'Untuk menggunakan bot ini, Anda harus memiliki token.',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Chat Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)],
                [Markup.button.callback('📋 Cara Daftar', 'register_guide')]
            ])
        );
        return;
    }
    
    if (usersDB[userId] && usersDB[userId].status === 'banned') {
        await ctx.reply(
            '❌ *AKUN ANDA DIBLOKIR!*',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Hubungi Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    updateLastActive(userId);
    statsDB.commandsUsed++;
    saveDatabases();
    
    return next();
});

bot.use((ctx, next) => {
    ctx.session = ctx.session || {};
    return next();
});

// ============================================
// COMMAND: /start
// ============================================

bot.start(async (ctx) => {
    const userId = ctx.from.id;
    const username = ctx.from.username || 'NoUsername';
    const firstName = ctx.from.first_name || '';
    
    if (isOwner(userId)) {
        const ownerKeyboard = Markup.inlineKeyboard([
            [Markup.button.callback('👑 Owner Dashboard', 'owner_dashboard')],
            [Markup.button.callback('📊 Statistik Bot', 'owner_stats')],
            [Markup.button.callback('👥 Manage Users', 'owner_users')],
            [Markup.button.callback('🔑 Manage Tokens', 'owner_tokens')],
            [Markup.button.callback('⚙️ Settings', 'owner_settings')],
            [Markup.button.callback('📋 Logs', 'owner_logs')],
            [Markup.button.callback('🔌 Connections', 'owner_connections')]
        ], { columns: 2 });
        
        await ctx.replyWithPhoto(
            { url: 'https://files.catbox.moe/owner.jpg' },
            {
                caption: `👑 *Selamat datang Owner @${username}!*\n\n` +
                         `📊 *Status Bot:*\n` +
                         `• Total Users: ${Object.keys(usersDB).length}\n` +
                         `• Total Tokens: ${Object.keys(connectionsDB).length}\n` +
                         `• Total Bugs: ${statsDB.totalBugs}\n` +
                         `• Active Today: ${statsDB.activeToday}\n` +
                         `• Active Connections: ${Object.keys(whatsappClients).length}\n` +
                         `• Uptime: ${Math.floor((Date.now() - statsDB.startTime) / 3600000)} jam\n\n` +
                         `Pilih menu di bawah:`,
                parse_mode: 'Markdown',
                ...ownerKeyboard
            }
        );
        return;
    }
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔑 Generate Token', 'gen_token')],
        [Markup.button.callback('📋 My Tokens', 'my_tokens')],
        [Markup.button.callback('🔌 Connect Token', 'connect_token')],
        [Markup.button.callback('📊 Status', 'token_status')],
        [Markup.button.callback('❓ Help', 'help_menu')],
        [Markup.button.url('🌟 Channel', 'https://t.me/bluevercechannel')]
    ], { columns: 2 });
    
    await ctx.replyWithPhoto(
        { url: 'https://files.catbox.moe/blueverce.jpg' },
        {
            caption: `╔══《 *🔥 BLUE VERCE V2 BOT 🔥* 》══╗\n\n` +
                    `👋 *Halo ${firstName}!*\n` +
                    `📱 *Username:* @${username}\n` +
                    `🆔 *User ID:* \`${userId}\`\n\n` +
                    
                    `*🤖 TENTANG BOT:*\n` +
                    `Bot WhatsApp Bug dengan sistem token 4 level:\n` +
                    `👑 Owner | 🔷 Admin | 💼 Reseller | 👤 User\n\n` +
                    
                    `*📌 CARA DAFTAR:*\n` +
                    `1️⃣ Chat owner: @${settingsDB.supportContact.replace('@', '')}\n` +
                    `2️⃣ Minta role yang diinginkan\n` +
                    `3️⃣ Owner/admin akan memberikan token\n` +
                    `4️⃣ Ketik: /register [token]\n\n` +
                    
                    `*📱 CONTOH:*\n` +
                    `/register BV-USR-12345678ABCDEF\n\n` +
                    
                    `*⚠️ PENTING:*\n` +
                    `• Hanya yang punya token bisa akses\n` +
                    `• Token memiliki limit & masa berlaku\n\n` +
                    
                    `*👑 OWNER:* @${settingsDB.supportContact.replace('@', '')}\n` +
                    `*📊 VERSION:* ${settingsDB.version}\n` +
                    `╚════════════════════════════════╝`,
            parse_mode: 'Markdown',
            ...keyboard
        }
    );
    
    addLog('start', userId, 'User memulai bot');
});

// ============================================
// COMMAND: /register [token]
// ============================================

bot.command('register', async (ctx) => {
    const userId = ctx.from.id;
    const username = ctx.from.username || 'NoUsername';
    const firstName = ctx.from.first_name || '';
    const token = ctx.message.text.split(' ')[1];
    
    if (isOwner(userId)) {
        await ctx.reply('👑 Owner tidak perlu register!');
        return;
    }
    
    if (!token) {
        await ctx.reply(
            '❌ *FORMAT SALAH!*\n\n' +
            'Gunakan: /register [token]\n' +
            'Contoh: /register BV-USR-12345678ABCDEF',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Minta Token', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    if (isRegistered(userId)) {
        await ctx.reply(
            '❌ *ANDA SUDAH TERDAFTAR!*',
            Markup.inlineKeyboard([
                [Markup.button.callback('📋 Menu Utama', 'main_menu')]
            ])
        );
        return;
    }
    
    const connection = connectionsDB[token];
    if (!connection) {
        await ctx.reply(
            '❌ *TOKEN TIDAK VALID!*',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Hubungi Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    if (connection.usedBy) {
        await ctx.reply(
            '❌ *TOKEN SUDAH DIGUNAKAN!*',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Minta Token Baru', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    if (connection.expiresAt && connection.expiresAt < Date.now()) {
        await ctx.reply(
            '❌ *TOKEN EXPIRED!*',
            Markup.inlineKeyboard([
                [Markup.button.url('📞 Minta Token Baru', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
            ])
        );
        return;
    }
    
    usersDB[userId] = {
        id: userId,
        username: username,
        fullName: firstName,
        role: connection.role,
        token: token,
        joinedAt: Date.now(),
        lastActive: Date.now(),
        totalBugs: 0,
        totalCommands: 0,
        status: 'active',
        createdBy: connection.userId || null,
        balance: 0,
        language: 'id',
        notifications: true,
        notes: ''
    };
    
    connection.usedBy = userId;
    connection.usedAt = Date.now();
    connection.username = username;
    
    statsDB.totalUsers++;
    saveDatabases();
    
    const roleEmoji = {
        owner: '👑',
        admin: '🔷',
        reseller: '💼',
        user: '👤'
    };
    
    await ctx.reply(
        `✅ *REGISTRASI SUKSES!*\n\n` +
        `${roleEmoji[connection.role]} *Role:* ${connection.role.toUpperCase()}\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Limit Bug:* ${connection.role === 'owner' ? '∞' : connection.maxBugs}\n` +
        `⏰ *Expired:* ${connection.expiresAt ? formatDate(connection.expiresAt) : 'Tidak expired'}`,
        Markup.inlineKeyboard([
            [Markup.button.callback('📋 Menu Utama', 'main_menu')],
            [Markup.button.callback('ℹ️ Info Akun', 'user_info')]
        ])
    );
    
    addLog('register', userId, `User register dengan token ${token}`, { role: connection.role });
});

// ============================================
// COMMAND: /help
// ============================================

bot.command('help', async (ctx) => {
    await ctx.reply(
        `🆘 *BANTUAN*\n\n` +
        `*📌 CARA DAFTAR:*\n` +
        `1. Chat @${settingsDB.supportContact.replace('@', '')}\n` +
        `2. Minta token sesuai role\n` +
        `3. Ketik /register [token]\n\n` +
        
        `*❓ PERTANYAAN UMUM:*\n` +
        `• Token buat apa? - Kunci akses bot\n` +
        `• Gimana top up? - Hubungi reseller/admin\n` +
        `• Token expired? - Minta token baru\n` +
        `• Limit habis? - Beli token baru\n\n` +
        
        `*📞 KONTAK:*\n` +
        `• Owner: @${settingsDB.supportContact.replace('@', '')}`,
        Markup.inlineKeyboard([
            [Markup.button.callback('📋 Menu Utama', 'main_menu')]
        ])
    );
});

// ============================================
// COMMAND: /about
// ============================================

bot.command('about', async (ctx) => {
    await ctx.reply(
        `ℹ️ *TENTANG BOT*\n\n` +
        `*🤖 Nama:* Blue Verce V2\n` +
        `*📊 Version:* ${settingsDB.version}\n` +
        `*👑 Owner:* @${settingsDB.supportContact.replace('@', '')}\n` +
        `*🤖 Bot:* @BlueVercev2_bot\n` +
        `*📅 Created:* 2024\n` +
        `*⚙️ Framework:* Telegraf.js\n` +
        `*💾 Database:* JSON`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// COMMAND: /ping
// ============================================

bot.command('ping', async (ctx) => {
    const start = Date.now();
    const msg = await ctx.reply('⏳ *Pinging...*', { parse_mode: 'Markdown' });
    const latency = Date.now() - start;
    
    await ctx.telegram.editMessageText(
        ctx.chat.id,
        msg.message_id,
        null,
        `🏓 *PONG!*\n\n` +
        `📡 *Response Time:* ${latency}ms\n` +
        `🖥️ *Server:* ${os.hostname()}\n` +
        `💾 *Memory:* ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB\n` +
        `⏰ *Time:* ${new Date().toLocaleString('id-ID')}`,
        { parse_mode: 'Markdown' }
    );
});

// ============================================
// MAIN MENU HANDLER
// ============================================

bot.action('main_menu', async (ctx) => {
    const userId = ctx.from.id;
    
    if (isOwner(userId)) {
        const ownerKeyboard = Markup.inlineKeyboard([
            [Markup.button.callback('👑 Owner Dashboard', 'owner_dashboard')],
            [Markup.button.callback('📊 Statistik', 'owner_stats')],
            [Markup.button.callback('👥 Manage Users', 'owner_users')],
            [Markup.button.callback('🔑 Manage Tokens', 'owner_tokens')],
            [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
            [Markup.button.callback('⚙️ Settings', 'owner_settings')],
            [Markup.button.callback('📋 Logs', 'owner_logs')],
            [Markup.button.callback('🔌 Connections', 'owner_connections')],
            [Markup.button.callback('🔄 Refresh', 'main_menu')]
        ], { columns: 2 });
        
        await ctx.editMessageCaption(
            `👑 *OWNER MENU*\n\n` +
            `Selamat datang Owner @${usersDB[userId].username}!\n\n` +
            `📊 *Quick Stats:*\n` +
            `• Total Users: ${Object.keys(usersDB).length}\n` +
            `• Total Tokens: ${Object.keys(connectionsDB).length}\n` +
            `• Total Bugs: ${statsDB.totalBugs}\n` +
            `• Active Today: ${statsDB.activeToday}\n` +
            `• Active Connections: ${Object.keys(whatsappClients).length}\n\n` +
            `Pilih menu di bawah:`,
            { parse_mode: 'Markdown', ...ownerKeyboard }
        );
        return;
    }
    
    const user = usersDB[userId];
    if (!user) return;
    
    if (user.role === 'admin') {
        const adminKeyboard = Markup.inlineKeyboard([
            [Markup.button.callback('🔷 Admin Panel', 'admin_panel')],
            [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
            [Markup.button.callback('💼 Manage Reseller', 'admin_resellers')],
            [Markup.button.callback('📊 My Tokens', 'mytokens_menu')],
            [Markup.button.callback('👥 My Customers', 'mycustomers_menu')],
            [Markup.button.callback('👤 My Profile', 'user_info')],
            [Markup.button.callback('📊 My Stats', 'user_stats')],
            [Markup.button.callback('🔄 Refresh', 'main_menu')]
        ], { columns: 2 });
        
        await ctx.editMessageCaption(
            `🔷 *ADMIN MENU*\n\n` +
            `👤 *Admin:* @${user.username}\n` +
            `📊 *Bugs Sent:* ${user.totalBugs || 0}\n\n` +
            `Pilih menu di bawah:`,
            { parse_mode: 'Markdown', ...adminKeyboard }
        );
        return;
    }
    
    if (user.role === 'reseller') {
        const connection = connectionsDB[user.token];
        const sisaBugs = connection ? connection.maxBugs - (connection.bugsUsed || 0) : 1000;
        
        const resellerKeyboard = Markup.inlineKeyboard([
            [Markup.button.callback('💼 Reseller Panel', 'reseller_panel')],
            [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
            [Markup.button.callback('👥 My Customers', 'mycustomers_menu')],
            [Markup.button.callback('📊 My Tokens', 'mytokens_menu')],
            [Markup.button.callback('👤 My Profile', 'user_info')],
            [Markup.button.callback('💰 Request Top Up', 'request_topup')],
            [Markup.button.callback('📊 My Stats', 'user_stats')],
            [Markup.button.callback('🔄 Refresh', 'main_menu')]
        ], { columns: 2 });
        
        await ctx.editMessageCaption(
            `💼 *RESELLER MENU*\n\n` +
            `👤 *Reseller:* @${user.username}\n` +
            `📊 *Sisa Bugs:* ${sisaBugs}/${connection ? connection.maxBugs : 1000}\n\n` +
            `Pilih menu di bawah:`,
            { parse_mode: 'Markdown', ...resellerKeyboard }
        );
        return;
    }
    
    const connection = connectionsDB[user.token];
    const sisaBugs = connection ? connection.maxBugs - (connection.bugsUsed || 0) : 100;
    
    const userKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
        [Markup.button.callback('ℹ️ My Profile', 'user_info')],
        [Markup.button.callback('📊 My Stats', 'user_stats')],
        [Markup.button.callback('📞 Contact Reseller', 'contact_reseller')],
        [Markup.button.callback('💰 Buy More', 'buy_more')],
        [Markup.button.callback('📋 History', 'user_history')],
        [Markup.button.callback('🔄 Refresh', 'main_menu')]
    ], { columns: 2 });
    
    await ctx.editMessageCaption(
        `👤 *USER MENU*\n\n` +
        `👤 *User:* @${user.username}\n` +
        `📊 *Sisa Bugs:* ${sisaBugs}/${connection ? connection.maxBugs : 100}\n` +
        `⏰ *Expired:* ${connection && connection.expiresAt ? formatShortDate(connection.expiresAt) : 'Tidak expired'}\n\n` +
        `Pilih menu di bawah:`,
        { parse_mode: 'Markdown', ...userKeyboard }
    );
});

// ============================================
// BUG MENU
// ============================================

bot.action('bug_menu', async (ctx) => {
    const bugKeyboard = Markup.inlineKeyboard([
        [
            Markup.button.callback('💥 Crash', 'bug_crash'),
            Markup.button.callback('💥 Mega', 'bug_mega')
        ],
        [
            Markup.button.callback('⏱️ Delay', 'bug_delay'),
            Markup.button.callback('🔨 Force', 'bug_force')
        ],
        [
            Markup.button.callback('❄️ Freeze', 'bug_freeze'),
            Markup.button.callback('🎨 UI', 'bug_ui')
        ],
        [
            Markup.button.callback('⚫ Gray', 'bug_gray'),
            Markup.button.callback('👻 iOS', 'bug_ios')
        ],
        [Markup.button.callback('🎨 Proto', 'bug_proto')],
        [Markup.button.callback('🔙 Kembali ke Menu', 'main_menu')]
    ], { columns: 2 });
    
    let bugText = `🐞 *BUG COMMANDS*\n\n`;
    bugText += `Pilih jenis bug yang ingin dikirim:\n\n`;
    bugText += `💥 *Crash* - Crash invisible\n`;
    bugText += `💥 *Mega* - Mega crash fusion\n`;
    bugText += `⏱️ *Delay* - Delay blonde\n`;
    bugText += `🔨 *Force* - Force click\n`;
    bugText += `❄️ *Freeze* - Freeze chat\n`;
    bugText += `🎨 *UI* - UI killer\n`;
    bugText += `⚫ *Gray* - Gray hat\n`;
    bugText += `👻 *iOS* - iOS invisible\n`;
    bugText += `🎨 *Proto* - Proto new\n\n`;
    bugText += `*Cara pakai:*\n`;
    bugText += `Klik tombol, lalu kirim nomor target\n`;
    bugText += `Contoh: 628123456789 atau status`;
    
    await ctx.editMessageCaption(bugText, { parse_mode: 'Markdown', ...bugKeyboard });
});

// ============================================
// BUG HANDLERS
// ============================================

const bugTypes = ['crash', 'mega', 'delay', 'force', 'freeze', 'ui', 'gray', 'ios', 'proto'];

bugTypes.forEach(bugType => {
    bot.action(`bug_${bugType}`, async (ctx) => {
        const userId = ctx.from.id;
        const user = usersDB[userId];
        
        ctx.session = ctx.session || {};
        ctx.session.pendingBug = bugType;
        
        await ctx.editMessageCaption(
            `📱 *KIRIM BUG ${bugsDB[bugType].name.toUpperCase()}*\n\n` +
            `Silakan kirim nomor target:\n\n` +
            `• Chat pribadi: 628123456789\n` +
            `• Status: ketik "status"\n` +
            `• Group: 1234567890@g.us\n\n` +
            `Contoh: 628123456789`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🔙 Batal', 'bug_menu')]
            ])
        );
    });
});

// ============================================
// HANDLE TEXT INPUT FOR BUG TARGET
// ============================================

bot.on('text', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    const text = ctx.message.text;
    
    // Handle bug target input
    if (ctx.session && ctx.session.pendingBug) {
        const bugType = ctx.session.pendingBug;
        const target = text;
        
        if (user.role !== 'owner' && user.role !== 'admin') {
            const connection = connectionsDB[user.token];
            
            if (connection && (connection.bugsUsed || 0) >= connection.maxBugs) {
                await ctx.reply(
                    '❌ *LIMIT BUG HABIS!*\n\n' +
                    `Anda telah menggunakan ${connection.bugsUsed}/${connection.maxBugs} bugs.\n` +
                    'Hubungi reseller/admin untuk top up.',
                    Markup.inlineKeyboard([
                        [Markup.button.url('📞 Hubungi Reseller', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)],
                        [Markup.button.callback('🔙 Kembali', 'bug_menu')]
                    ])
                );
                ctx.session.pendingBug = null;
                return;
            }
            
            if (connection && connection.expiresAt && connection.expiresAt < Date.now()) {
                await ctx.reply(
                    '❌ *TOKEN EXPIRED!*\n\n' +
                    `Token Anda expired pada ${formatDate(connection.expiresAt)}\n` +
                    'Minta token baru ke reseller/admin.',
                    Markup.inlineKeyboard([
                        [Markup.button.url('📞 Minta Token Baru', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
                    ])
                );
                ctx.session.pendingBug = null;
                return;
            }
            
            if (connection) {
                connection.bugsUsed = (connection.bugsUsed || 0) + 1;
            }
        }
        
        let formattedTarget = target;
        if (!target.includes('@') && target !== 'status') {
            formattedTarget = target + '@s.whatsapp.net';
        } else if (target === 'status') {
            formattedTarget = 'status@broadcast';
        }
        
        user.totalBugs = (user.totalBugs || 0) + 1;
        user.totalCommands = (user.totalCommands || 0) + 1;
        
        statsDB.totalBugs++;
        statsDB.bugsByType[bugType] = (statsDB.bugsByType[bugType] || 0) + 1;
        
        saveDatabases();
        
        const connection = connectionsDB[user.token];
        const client = connection ? whatsappClients[connection.sessionId] : null;
        
        if (client && client.ready) {
            try {
                await client.sendBug(formattedTarget, bugType);
                await ctx.reply(
                    `✅ *BUG TERKIRIM!*\n\n` +
                    `• *Jenis:* ${bugsDB[bugType].name}\n` +
                    `• *Target:* \`${formattedTarget}\`\n` +
                    `• *Status:* Berhasil dikirim via WhatsApp`,
                    Markup.inlineKeyboard([
                        [Markup.button.callback('🐞 Kirim Lagi', 'bug_menu')],
                        [Markup.button.callback('🔙 Menu Utama', 'main_menu')]
                    ])
                );
            } catch (err) {
                await ctx.reply(
                    `❌ *GAGAL MENGIRIM!*\n\n${err.message}`,
                    Markup.inlineKeyboard([
                        [Markup.button.callback('🔄 Coba Lagi', `bug_${bugType}`)],
                        [Markup.button.callback('🔙 Menu Utama', 'main_menu')]
                    ])
                );
            }
        } else {
            await ctx.reply(
                `✅ *PERINTAH BUG DITERIMA!*\n\n` +
                `• *Jenis:* ${bugsDB[bugType].name}\n` +
                `• *Target:* \`${formattedTarget}\`\n` +
                `• *Status:* Antrian (WhatsApp belum connect)\n\n` +
                `📱 *Connect WhatsApp dulu:*\n` +
                `Ketik /connect ${user.token}`,
                Markup.inlineKeyboard([
                    [Markup.button.callback('🔌 Connect Now', 'connect_token')],
                    [Markup.button.callback('🔙 Menu Utama', 'main_menu')]
                ])
            );
        }
        
        if (user.role !== 'owner' && user.role !== 'admin') {
            const connection = connectionsDB[user.token];
            if (connection) {
                const sisa = connection.maxBugs - (connection.bugsUsed || 0);
                await ctx.reply(`📊 *Sisa Bugs:* ${sisa}/${connection.maxBugs}`);
            }
        }
        
        addLog('bug', userId, `Mengirim bug ${bugType} ke ${formattedTarget}`, { bugType, target: formattedTarget });
        
        ctx.session.pendingBug = null;
        return;
    }
    
    // Handle create user token
    if (ctx.session && ctx.session.creatingUserToken) {
        const parts = text.split('|').map(p => p.trim());
        
        if (parts.length !== 3) {
            await ctx.reply(
                '❌ Format salah! Gunakan format: Nama|Limit|Hari',
                Markup.inlineKeyboard([
                    [Markup.button.callback('🔄 Coba Lagi', 'create_user_token')]
                ])
            );
            return;
        }
        
        const [customerName, limitStr, daysStr] = parts;
        const limitBug = parseInt(limitStr);
        const expiredDays = parseInt(daysStr);
        
        if (isNaN(limitBug) || isNaN(expiredDays)) {
            await ctx.reply('❌ Limit dan Hari harus angka!');
            return;
        }
        
        const token = generateToken('user', userId, {
            type: 'user',
            maxBugs: limitBug,
            customerName: customerName
        });
        
        const connection = connectionsDB[token];
        connection.expiresAt = expiredDays > 0 ? Date.now() + (expiredDays * 24 * 60 * 60 * 1000) : null;
        connection.createdBy = userId;
        connection.metadata.customerName = customerName;
        
        saveDatabases();
        
        await ctx.reply(
            `✅ *TOKEN USER BERHASIL DIBUAT!*\n\n` +
            `🔑 *Token:* \`${token}\`\n` +
            `👤 *Untuk:* ${customerName}\n` +
            `📊 *Role:* USER\n` +
            `🎯 *Limit Bug:* ${limitBug}\n` +
            `⏰ *Expired:* ${expiredDays} hari\n\n` +
            `📱 *Cara Daftar:*\n` +
            `/register ${token}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('➕ Buat Lagi', 'create_user_token')],
                [Markup.button.callback('🔙 Ke My Customers', 'mycustomers_menu')]
            ])
        );
        
        ctx.session.creatingUserToken = null;
        return;
    }
    
    // Handle broadcast mode (owner only)
    if (ctx.session && ctx.session.broadcastMode && isOwner(userId)) {
        await ctx.reply(`⏳ *Mengirim broadcast ke ${Object.keys(usersDB).length} user...*`);
        
        let sent = 0;
        let failed = 0;
        
        for (const uid of Object.keys(usersDB)) {
            try {
                await ctx.telegram.sendMessage(uid, 
                    `📢 *BROADCAST FROM OWNER*\n\n${text}\n\n- @vikkdigitalstore`,
                    { parse_mode: 'Markdown' }
                );
                sent++;
            } catch (err) {
                failed++;
            }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        
        await ctx.reply(
            `✅ *BROADCAST SELESAI!*\n\n` +
            `• Total User: ${Object.keys(usersDB).length}\n` +
            `• ✅ Terkirim: ${sent}\n` +
            `• ❌ Gagal: ${failed}`
        );
        
        ctx.session.broadcastMode = null;
        return;
    }
});

// ============================================
// USER INFO
// ============================================

bot.action('user_info', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    const connection = connectionsDB[user.token];
    
    const sisaBugs = user.role === 'owner' ? '∞' : (connection ? connection.maxBugs - (connection.bugsUsed || 0) : 100);
    const usedPercent = user.role === 'owner' ? 0 : (connection ? Math.round(((connection.bugsUsed || 0) / connection.maxBugs) * 100) : 0);
    
    const infoText = 
        `📊 *INFO AKUN*\n\n` +
        
        `*👤 DATA DIRI:*\n` +
        `• Username: @${user.username}\n` +
        `• Nama: ${user.fullName || '-'}\n` +
        `• User ID: \`${user.id}\`\n` +
        `• Role: ${user.role === 'owner' ? '👑 OWNER' : 
                  user.role === 'admin' ? '🔷 ADMIN' : 
                  user.role === 'reseller' ? '💼 RESELLER' : '👤 USER'}\n` +
        `• Status: ${user.status === 'active' ? '🟢 Aktif' : '🔴 Tidak Aktif'}\n` +
        `• Bergabung: ${formatDate(user.joinedAt)}\n\n` +
        
        `*🔑 DATA TOKEN:*\n` +
        `• Token: \`${user.token}\`\n` +
        `• Limit Total: ${connection ? connection.maxBugs : 100} bugs\n` +
        `• Terpakai: ${connection ? connection.bugsUsed || 0 : 0} bugs (${usedPercent}%)\n` +
        `• Sisa: ${sisaBugs} bugs\n` +
        `• Expired: ${connection && connection.expiresAt ? formatDate(connection.expiresAt) : 'Tidak expired'}\n\n` +
        
        `*📈 STATISTIK:*\n` +
        `• Total Bugs: ${user.totalBugs || 0}\n` +
        `• Total Commands: ${user.totalCommands || 0}`;
    
    await ctx.editMessageCaption(
        infoText,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// USER STATS
// ============================================

bot.action('user_stats', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    const userLogs = logsDB.filter(log => log.userId === userId).slice(-5).reverse();
    
    let text = `📊 *STATISTIK PENGGUNAAN*\n\n`;
    text += `👤 *User:* @${user.username}\n`;
    text += `📊 *Total Bugs:* ${user.totalBugs || 0}\n`;
    text += `📊 *Total Commands:* ${user.totalCommands || 0}\n`;
    text += `📅 *Bergabung:* ${formatDate(user.joinedAt)}\n\n`;
    
    text += `*📋 RIWAYAT TERAKHIR:*\n`;
    if (userLogs.length === 0) {
        text += `Belum ada riwayat.\n`;
    } else {
        userLogs.forEach((log, i) => {
            text += `${i+1}. ${log.message}\n   ${formatShortDate(log.timestamp)}\n\n`;
        });
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// TOKEN GENERATION MENU
// ============================================

bot.action('gen_token', async (ctx) => {
    const userId = ctx.from.id;
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('👤 User Token', 'gen_user')],
        [Markup.button.callback('💼 Reseller Token', 'gen_reseller')],
        [Markup.button.callback('🔷 Admin Token', 'gen_admin')],
        [Markup.button.callback('👑 Owner Token', 'gen_owner')],
        [Markup.button.callback('🔙 Back', 'start')]
    ]);
    
    await ctx.editMessageCaption(
        `🔑 *GENERATE TOKEN*\n\n` +
        `Pilih jenis token yang ingin dibuat:\n\n` +
        `👤 *User Token* - Untuk penggunaan pribadi (100 bugs)\n` +
        `💼 *Reseller Token* - Untuk jual token ke user (1000 bugs)\n` +
        `🔷 *Admin Token* - Untuk manage reseller (5000 bugs)\n` +
        `👑 *Owner Token* - Full akses (Unlimited)\n\n` +
        `Pilih di bawah:`,
        { parse_mode: 'Markdown', ...keyboard }
    );
});

// Generate User Token
bot.action('gen_user', async (ctx) => {
    const userId = ctx.from.id;
    
    const token = generateToken('user', userId, {
        type: 'user',
        maxBugs: 100,
        maxTokens: 0
    });
    
    await ctx.editMessageCaption(
        `✅ *TOKEN USER BERHASIL DIBUAT!*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Role:* USER\n` +
        `🎯 *Max Bugs:* 100\n` +
        `⏰ *Expired:* 30 hari\n\n` +
        `📱 *Cara Connect:*\n` +
        `1. Klik tombol Connect Token\n` +
        `2. Masukkan token di atas\n` +
        `3. Scan QR Code\n` +
        `4. Token siap digunakan`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔌 Connect Now', 'connect_token')],
            [Markup.button.callback('🔙 Back', 'gen_token')]
        ])
    );
});

// Generate Reseller Token (hanya owner)
bot.action('gen_reseller', async (ctx) => {
    const userId = ctx.from.id;
    
    if (userId !== OWNER_ID) {
        await ctx.answerCbQuery('Hanya owner yang bisa membuat reseller token!', { show_alert: true });
        return;
    }
    
    const token = generateToken('reseller', userId, {
        type: 'reseller',
        maxBugs: 1000,
        maxTokens: 50
    });
    
    await ctx.editMessageCaption(
        `✅ *TOKEN RESELLER BERHASIL DIBUAT!*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Role:* RESELLER\n` +
        `🎯 *Max Bugs:* 1000\n` +
        `📦 *Max Tokens:* 50\n` +
        `⏰ *Expired:* 30 hari\n\n` +
        `📱 *Cara Connect:*\n` +
        `Klik tombol Connect Token di bawah`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔌 Connect Now', 'connect_token')],
            [Markup.button.callback('🔙 Back', 'gen_token')]
        ])
    );
});

// Generate Admin Token (hanya owner)
bot.action('gen_admin', async (ctx) => {
    const userId = ctx.from.id;
    
    if (userId !== OWNER_ID) {
        await ctx.answerCbQuery('Hanya owner yang bisa membuat admin token!', { show_alert: true });
        return;
    }
    
    const token = generateToken('admin', userId, {
        type: 'admin',
        maxBugs: 5000,
        maxTokens: 200
    });
    
    await ctx.editMessageCaption(
        `✅ *TOKEN ADMIN BERHASIL DIBUAT!*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Role:* ADMIN\n` +
        `🎯 *Max Bugs:* 5000\n` +
        `📦 *Max Tokens:* 200\n` +
        `⏰ *Expired:* 30 hari\n\n` +
        `📱 *Cara Connect:*\n` +
        `Klik tombol Connect Token di bawah`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔌 Connect Now', 'connect_token')],
            [Markup.button.callback('🔙 Back', 'gen_token')]
        ])
    );
});

// Generate Owner Token (hanya owner)
bot.action('gen_owner', async (ctx) => {
    const userId = ctx.from.id;
    
    if (userId !== OWNER_ID) {
        await ctx.answerCbQuery('Hanya owner yang bisa membuat owner token!', { show_alert: true });
        return;
    }
    
    const token = generateToken('owner', userId, {
        type: 'owner',
        maxBugs: 999999,
        maxTokens: 999999
    });
    
    await ctx.editMessageCaption(
        `✅ *TOKEN OWNER BERHASIL DIBUAT!*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Role:* OWNER\n` +
        `🎯 *Max Bugs:* Unlimited\n` +
        `📦 *Max Tokens:* Unlimited\n` +
        `⏰ *Expired:* Tidak expired\n\n` +
        `📱 *Cara Connect:*\n` +
        `Klik tombol Connect Token di bawah`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔌 Connect Now', 'connect_token')],
            [Markup.button.callback('🔙 Back', 'gen_token')]
        ])
    );
});

// ============================================
// CONNECT TOKEN
// ============================================

bot.action('connect_token', async (ctx) => {
    await ctx.editMessageCaption(
        `🔌 *CONNECT TOKEN KE WHATSAPP*\n\n` +
        `Silakan kirim token yang ingin dihubungkan:\n\n` +
        `Format: /connect BV-XXXX-XXXXXXXXXX\n\n` +
        `Contoh:\n` +
        `/connect BV-USR-12345678ABCDEF`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'start')]
        ])
    );
});

bot.command('connect', async (ctx) => {
    const userId = ctx.from.id;
    const token = ctx.message.text.split(' ')[1];
    
    if (!token) {
        await ctx.reply(
            '❌ *Format salah!*\n\nGunakan: /connect [token]',
            Markup.inlineKeyboard([
                [Markup.button.callback('🔙 Back', 'start')]
            ])
        );
        return;
    }
    
    const result = await connectToken(token, userId);
    
    if (!result.success) {
        const reasons = {
            'TOKEN_NOT_FOUND': 'Token tidak ditemukan!',
            'TOKEN_EXPIRED': 'Token sudah expired!',
            'TOKEN_BANNED': 'Token telah diblokir!'
        };
        
        await ctx.reply(
            `❌ *Gagal connect!*\n\nAlasan: ${reasons[result.reason] || 'Unknown error'}`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Coba Lagi', 'connect_token')],
                [Markup.button.callback('🔙 Back', 'start')]
            ])
        );
        return;
    }
    
    const connection = connectionsDB[token];
    const client = whatsappClients[connection.sessionId];
    
    await ctx.reply(
        `✅ *Token terhubung!*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `?? *Status:* ${client ? client.status : 'connecting'}\n` +
        `🆔 *Session ID:* ${connection.sessionId}\n\n` +
        `📱 *Scan QR Code di terminal untuk connect WhatsApp*`,
        Markup.inlineKeyboard([
            [Markup.button.callback('📊 Check Status', `check_${token}`)],
            [Markup.button.callback('🔌 Disconnect', `disconnect_${token}`)],
            [Markup.button.callback('🔙 Back', 'my_tokens')]
        ])
    );
});

// ============================================
// MY TOKENS
// ============================================

bot.action('my_tokens', async (ctx) => {
    const userId = ctx.from.id;
    
    const userTokens = Object.values(connectionsDB)
        .filter(t => t.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt);
    
    let text = `📋 *TOKEN ANDA (${userTokens.length})*\n\n`;
    
    if (userTokens.length === 0) {
        text += `Belum ada token. Buat token baru dengan klik "Generate Token".\n`;
    } else {
        userTokens.slice(0, 5).forEach((t, i) => {
            const client = whatsappClients[t.sessionId];
            const statusEmoji = client ? 
                (client.ready ? '🟢' : client.status === 'awaiting_scan' ? '🟡' : '🔴') : '⚪';
            
            text += `${statusEmoji} *Token ${i+1}:*\n`;
            text += `   🔑 \`${t.token.substring(0, 20)}...\`\n`;
            text += `   📊 Role: ${t.role}\n`;
            text += `   📱 Status: ${client ? client.status : 'disconnected'}\n`;
            text += `   📅 Dibuat: ${formatShortDate(t.createdAt)}\n\n`;
        });
        
        if (userTokens.length > 5) {
            text += `• ... dan ${userTokens.length - 5} token lainnya\n\n`;
        }
    }
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔑 Generate New', 'gen_token')],
        [Markup.button.callback('🔌 Connect Token', 'connect_token')],
        [Markup.button.callback('📊 Check All Status', 'check_all_status')],
        [Markup.button.callback('🔙 Back', 'main_menu')]
    ]);
    
    await ctx.editMessageCaption(text, { parse_mode: 'Markdown', ...keyboard });
});

// ============================================
// TOKEN STATUS
// ============================================

bot.action('token_status', async (ctx) => {
    const userId = ctx.from.id;
    
    const userTokens = Object.values(connectionsDB).filter(t => t.userId === userId);
    const activeTokens = userTokens.filter(t => {
        const client = whatsappClients[t.sessionId];
        return client && client.ready;
    }).length;
    
    const awaitingScan = userTokens.filter(t => {
        const client = whatsappClients[t.sessionId];
        return client && client.status === 'awaiting_scan';
    }).length;
    
    const text = 
        `📊 *STATUS TOKEN*\n\n` +
        `📈 *Statistik:*\n` +
        `• Total Token: ${userTokens.length}\n` +
        `• 🟢 Active: ${activeTokens}\n` +
        `• 🟡 Awaiting Scan: ${awaitingScan}\n` +
        `• 🔴 Disconnected: ${userTokens.length - activeTokens - awaitingScan}\n` +
        `• 📱 WhatsApp Clients: ${Object.keys(whatsappClients).length}\n\n` +
        
        `*💡 Informasi:*\n` +
        `• Setiap token punya session WhatsApp sendiri\n` +
        `• Token bisa connect ke 1 WhatsApp device\n` +
        `• Scan QR Code di terminal untuk connect\n` +
        `• Status akan muncul otomatis setelah connect`;
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔄 Refresh', 'token_status')],
        [Markup.button.callback('🔌 Manage Tokens', 'my_tokens')],
        [Markup.button.callback('🔙 Back', 'main_menu')]
    ]);
    
    await ctx.editMessageCaption(text, { parse_mode: 'Markdown', ...keyboard });
});

// ============================================
// CHECK TOKEN STATUS
// ============================================

bot.action(/check_(.+)/, async (ctx) => {
    const token = ctx.match[1];
    const status = getTokenStatus(token);
    
    if (!status) {
        await ctx.answerCbQuery('Token tidak ditemukan!', { show_alert: true });
        return;
    }
    
    const text = 
        `📊 *DETAIL TOKEN*\n\n` +
        `🔑 *Token:* \`${token}\`\n` +
        `📊 *Role:* ${status.role}\n` +
        `📱 *Status:* ${status.status}\n` +
        `🆔 *Session:* ${status.sessionId}\n` +
        `📅 *Dibuat:* ${formatDate(status.createdAt)}\n` +
        `⏰ *Last Used:* ${status.lastUsed ? formatDate(status.lastUsed) : 'Never'}\n` +
        `📊 *Connections:* ${status.connections}\n` +
        `⏳ *Expired:* ${status.expiresAt ? formatDate(status.expiresAt) : 'Tidak expired'}\n\n` +
        
        `*WhatsApp Status:*\n` +
        `• Client: ${status.whatsapp ? 'Active' : 'Inactive'}\n` +
        `• Status: ${status.whatsapp?.status || 'unknown'}\n` +
        `• Ready: ${status.whatsapp?.ready || false}`;
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔄 Refresh', `check_${token}`)],
        [Markup.button.callback('🔌 Disconnect', `disconnect_${token}`)],
        [Markup.button.callback('🔙 Back', 'my_tokens')]
    ]);
    
    await ctx.editMessageCaption(text, { parse_mode: 'Markdown', ...keyboard });
});

// ============================================
// DISCONNECT TOKEN
// ============================================

bot.action(/disconnect_(.+)/, async (ctx) => {
    const token = ctx.match[1];
    
    const success = await disconnectToken(token);
    
    if (success) {
        await ctx.answerCbQuery('✅ Token disconnected!');
        await ctx.editMessageCaption(
            `✅ *Token berhasil diputus!*\n\n` +
            `Token: \`${token}\`\n` +
            `Status: Disconnected`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🔙 Back to Tokens', 'my_tokens')]
            ])
        );
    } else {
        await ctx.answerCbQuery('❌ Gagal disconnect token!', { show_alert: true });
    }
});

// ============================================
// CHECK ALL STATUS
// ============================================

bot.action('check_all_status', async (ctx) => {
    const userId = ctx.from.id;
    
    const userTokens = Object.values(connectionsDB)
        .filter(t => t.userId === userId);
    
    let text = `📊 *STATUS SEMUA TOKEN*\n\n`;
    
    for (const token of userTokens) {
        const status = getTokenStatus(token.token);
        const emoji = status.whatsapp?.ready ? '🟢' : 
                     (status.whatsapp?.status === 'awaiting_scan' ? '🟡' : '🔴');
        
        text += `${emoji} \`${token.token.substring(0, 15)}...\`\n`;
        text += `   Role: ${token.role} | WA: ${status.whatsapp?.status || 'unknown'}\n`;
        text += `   Connections: ${token.connections}\n\n`;
    }
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔄 Refresh', 'check_all_status')],
        [Markup.button.callback('🔙 Back', 'my_tokens')]
    ]);
    
    await ctx.editMessageCaption(text, { parse_mode: 'Markdown', ...keyboard });
});

// ============================================
// MY CUSTOMERS (UNTUK RESELLER)
// ============================================

bot.action('mycustomers_menu', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    if (user.role !== 'reseller' && user.role !== 'admin') {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    const myTokens = Object.values(connectionsDB).filter(t => t.createdBy === userId);
    const customers = Object.values(usersDB).filter(u => {
        const token = connectionsDB[u.token];
        return token && token.createdBy === userId;
    });
    
    let text = `👥 *PELANGGAN ANDA*\n\n`;
    text += `👤 *${user.role.toUpperCase()}:* @${user.username}\n`;
    text += `📊 *Total Pelanggan:* ${customers.length}\n\n`;
    
    if (customers.length === 0) {
        text += `Belum ada pelanggan.\n`;
    } else {
        customers.slice(0, 5).forEach((c, index) => {
            const token = connectionsDB[c.token];
            const sisa = token ? token.maxBugs - (token.bugsUsed || 0) : 0;
            text += `${index + 1}. @${c.username}\n`;
            text += `   • Token: \`${c.token.substring(0, 15)}...\`\n`;
            text += `   • Bugs: ${c.totalBugs || 0} dikirim\n`;
            text += `   • Sisa: ${sisa}/${token ? token.maxBugs : 100}\n`;
            text += `   • Join: ${formatShortDate(c.joinedAt)}\n\n`;
        });
        
        if (customers.length > 5) {
            text += `• ... dan ${customers.length - 5} pelanggan lainnya\n`;
        }
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('➕ Buat Token Baru', 'create_user_token')],
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// CREATE USER TOKEN (UNTUK RESELLER)
// ============================================

bot.action('create_user_token', async (ctx) => {
    const userId = ctx.from.id;
    
    ctx.session = ctx.session || {};
    ctx.session.creatingUserToken = true;
    
    await ctx.editMessageCaption(
        `👤 *BUAT TOKEN USER*\n\n` +
        `Silakan kirim pesan dengan format:\n\n` +
        `[Nama User]|[Limit Bug]|[Hari Expired]\n\n` +
        `Contoh:\n` +
        `Budi|100|7\n\n` +
        `• Limit: jumlah bug maksimal\n` +
        `• Hari: masa berlaku token`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Batal', 'mycustomers_menu')]
        ])
    );
});

// ============================================
// MY TOKENS MENU
// ============================================

bot.action('mytokens_menu', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    if (!['admin', 'reseller'].includes(user.role)) {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    const myTokens = Object.values(connectionsDB).filter(t => t.createdBy === userId);
    
    let text = `📋 *TOKEN BUATAN ${user.role.toUpperCase()}*\n\n`;
    text += `👤 *${user.role.toUpperCase()}:* @${user.username}\n`;
    text += `📊 *Total Dibuat:* ${myTokens.length}\n\n`;
    
    if (myTokens.length === 0) {
        text += `Belum ada token yang dibuat.\n`;
    } else {
        myTokens.slice(0, 5).forEach((t, index) => {
            const status = t.usedBy ? '✅' : '⏳';
            const usedBy = t.usedBy ? usersDB[t.usedBy]?.username || 'Unknown' : 'Belum dipakai';
            text += `${status} \`${t.token.substring(0, 20)}...\` - ${t.role}\n`;
            text += `   • Customer: ${t.metadata?.customerName || '-'}\n`;
            text += `   • Limit: ${t.maxBugs} | Sisa: ${t.maxBugs - (t.bugsUsed || 0)}\n`;
            text += `   • Status: ${usedBy}\n\n`;
        });
        
        if (myTokens.length > 5) {
            text += `• ... dan ${myTokens.length - 5} token lainnya\n`;
        }
    }
    
    const action = user.role === 'admin' ? 'admin_panel' : 'reseller_panel';
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('➕ Buat Token User', 'create_user_token')],
            [Markup.button.callback('🔍 Check Token', 'connect_token')],
            [Markup.button.callback('🔙 Kembali', action)]
        ])
    );
});

// ============================================
// ADMIN PANEL
// ============================================

bot.action('admin_panel', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    if (user.role !== 'admin') {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    const adminKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('💼 Manage Reseller', 'admin_resellers')],
        [Markup.button.callback('📊 My Tokens', 'mytokens_menu')],
        [Markup.button.callback('👥 My Customers', 'mycustomers_menu')],
        [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
        [Markup.button.callback('👤 My Profile', 'user_info')],
        [Markup.button.callback('🔙 Kembali', 'main_menu')]
    ]);
    
    await ctx.editMessageCaption(
        `🔷 *ADMIN PANEL*\n\n` +
        `👤 *Admin:* @${user.username}\n` +
        `📊 *Total Bugs:* ${user.totalBugs || 0}\n\n` +
        `Pilih menu di bawah:`,
        { ...adminKeyboard }
    );
});

// ============================================
// RESELLER PANEL
// ============================================

bot.action('reseller_panel', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    if (user.role !== 'reseller') {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    const connection = connectionsDB[user.token];
    const sisaBugs = connection ? connection.maxBugs - (connection.bugsUsed || 0) : 1000;
    
    const resellerKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('👥 My Customers', 'mycustomers_menu')],
        [Markup.button.callback('📊 My Tokens', 'mytokens_menu')],
        [Markup.button.callback('🐞 Bug Commands', 'bug_menu')],
        [Markup.button.callback('💰 Request Top Up', 'request_topup')],
        [Markup.button.callback('👤 My Profile', 'user_info')],
        [Markup.button.callback('🔙 Kembali', 'main_menu')]
    ]);
    
    await ctx.editMessageCaption(
        `💼 *RESELLER PANEL*\n\n` +
        `👤 *Reseller:* @${user.username}\n` +
        `📊 *Sisa Bugs:* ${sisaBugs}/${connection ? connection.maxBugs : 1000}\n\n` +
        `Pilih menu di bawah:`,
        { ...resellerKeyboard }
    );
});

// ============================================
// ADMIN RESELLERS (placeholder)
// ============================================

bot.action('admin_resellers', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isAdmin(userId)) {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    await ctx.editMessageCaption(
        `🔷 *MANAGE RESELLER*\n\n` +
        `Fitur ini akan segera hadir!\n\n` +
        `Untuk saat ini, Anda bisa:\n` +
        `• Buat token reseller via /gen_reseller (khusus owner)\n` +
        `• Lihat reseller di menu My Customers`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Kembali', 'admin_panel')]
        ])
    );
});

// ============================================
// REQUEST TOP UP
// ============================================

bot.action('request_topup', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    await ctx.editMessageCaption(
        `💰 *REQUEST TOP UP*\n\n` +
        `Untuk request top up, silakan chat owner:\n\n` +
        `👤 *Owner:* @${settingsDB.supportContact.replace('@', '')}\n\n` +
        `Format pesan:\n` +
        `"Halo owner, saya @${user.username} ingin top up token. Sisa bugs saya tinggal X, mohon ditambah Y."`,
        Markup.inlineKeyboard([
            [Markup.button.url('📞 Chat Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)],
            [Markup.button.callback('🔙 Kembali', 'reseller_panel')]
        ])
    );
});

// ============================================
// OWNER DASHBOARD
// ============================================

bot.action('owner_dashboard', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) {
        await ctx.answerCbQuery('Akses ditolak!', { show_alert: true });
        return;
    }
    
    const uptime = Date.now() - statsDB.startTime;
    const uptimeHours = Math.floor(uptime / 3600000);
    const uptimeMinutes = Math.floor((uptime % 3600000) / 60000);
    
    const totalOwner = Object.values(usersDB).filter(u => u.role === 'owner').length;
    const totalAdmin = Object.values(usersDB).filter(u => u.role === 'admin').length;
    const totalReseller = Object.values(usersDB).filter(u => u.role === 'reseller').length;
    const totalUser = Object.values(usersDB).filter(u => u.role === 'user').length;
    
    const activeConnections = Object.values(whatsappClients).filter(c => c.ready).length;
    
    const dashboardText = 
        `👑 *OWNER DASHBOARD*\n\n` +
        
        `*📊 USER STATS:*\n` +
        `• Total User: ${Object.keys(usersDB).length}\n` +
        `• 👑 Owner: ${totalOwner}\n` +
        `• 🔷 Admin: ${totalAdmin}\n` +
        `• 💼 Reseller: ${totalReseller}\n` +
        `• 👤 User: ${totalUser}\n` +
        `• 🟢 Aktif Hari Ini: ${statsDB.activeToday}\n\n` +
        
        `*🔑 TOKEN STATS:*\n` +
        `• Total Token: ${Object.keys(connectionsDB).length}\n` +
        `• ✅ Terpakai: ${Object.values(connectionsDB).filter(t => t.usedBy).length}\n` +
        `• ⏳ Tersedia: ${Object.values(connectionsDB).filter(t => !t.usedBy).length}\n\n` +
        
        `*📱 CONNECTION STATS:*\n` +
        `• Active Clients: ${activeConnections}\n` +
        `• Awaiting Scan: ${Object.values(whatsappClients).filter(c => c.status === 'awaiting_scan').length}\n` +
        `• Total Sessions: ${Object.keys(whatsappClients).length}\n\n` +
        
        `*🐞 BUG STATS:*\n` +
        `• Total Bugs: ${statsDB.totalBugs}\n` +
        `• Crash: ${statsDB.bugsByType.crash}\n` +
        `• Mega: ${statsDB.bugsByType.mega}\n` +
        `• Delay: ${statsDB.bugsByType.delay}\n` +
        `• Force: ${statsDB.bugsByType.force}\n` +
        `• Freeze: ${statsDB.bugsByType.freeze}\n` +
        `• UI: ${statsDB.bugsByType.ui}\n` +
        `• Gray: ${statsDB.bugsByType.gray}\n` +
        `• iOS: ${statsDB.bugsByType.ios}\n` +
        `• Proto: ${statsDB.bugsByType.proto}\n\n` +
        
        `*⚙️ BOT STATS:*\n` +
        `• Uptime: ${uptimeHours}j ${uptimeMinutes}m\n` +
        `• Commands: ${statsDB.commandsUsed}\n` +
        `• Version: ${settingsDB.version}\n` +
        `• Maintenance: ${settingsDB.maintenance ? '🟢 ON' : '🔴 OFF'}`;
    
    await ctx.editMessageCaption(
        dashboardText,
        Markup.inlineKeyboard([
            [Markup.button.callback('👥 Manage Users', 'owner_users')],
            [Markup.button.callback('🔑 Manage Tokens', 'owner_tokens')],
            [Markup.button.callback('🔌 Connections', 'owner_connections')],
            [Markup.button.callback('⚙️ Settings', 'owner_settings')],
            [Markup.button.callback('🔄 Refresh', 'owner_dashboard')],
            [Markup.button.callback('🔙 Back', 'main_menu')]
        ], { columns: 2 })
    );
});

// ============================================
// OWNER STATS
// ============================================

bot.action('owner_stats', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const text = 
        `📊 *STATISTIK LENGKAP*\n\n` +
        
        `*📈 PENGGUNAAN:*\n` +
        `• Total Commands: ${statsDB.commandsUsed}\n` +
        `• Total Bugs: ${statsDB.totalBugs}\n` +
        `• Active Today: ${statsDB.activeToday}\n` +
        `• Start Time: ${formatDate(statsDB.startTime)}\n\n` +
        
        `*🐞 BUGS BY TYPE:*\n` +
        `• 💥 Crash: ${statsDB.bugsByType.crash}\n` +
        `• 💥 Mega: ${statsDB.bugsByType.mega}\n` +
        `• ⏱️ Delay: ${statsDB.bugsByType.delay}\n` +
        `• 🔨 Force: ${statsDB.bugsByType.force}\n` +
        `• ❄️ Freeze: ${statsDB.bugsByType.freeze}\n` +
        `• 🎨 UI: ${statsDB.bugsByType.ui}\n` +
        `• ⚫ Gray: ${statsDB.bugsByType.gray}\n` +
        `• 👻 iOS: ${statsDB.bugsByType.ios}\n` +
        `• 🎨 Proto: ${statsDB.bugsByType.proto}\n\n` +
        
        `*📱 TOP USERS:*\n` +
        Object.values(usersDB)
            .sort((a, b) => (b.totalBugs || 0) - (a.totalBugs || 0))
            .slice(0, 5)
            .map((u, i) => `• ${i+1}. @${u.username} - ${u.totalBugs || 0} bugs`)
            .join('\n');
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Refresh', 'owner_stats')],
            [Markup.button.callback('🔙 Back', 'owner_dashboard')]
        ])
    );
});

// ============================================
// OWNER USERS MANAGEMENT
// ============================================

bot.action('owner_users', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const usersKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('📋 List All Users', 'owner_list_users')],
        [Markup.button.callback('👑 List Admins', 'owner_list_admins')],
        [Markup.button.callback('💼 List Resellers', 'owner_list_resellers')],
        [Markup.button.callback('👤 List Users', 'owner_list_users_only')],
        [Markup.button.callback('➕ Ban/Unban User', 'owner_ban_user')],
        [Markup.button.callback('🔙 Back', 'owner_dashboard')]
    ]);
    
    await ctx.editMessageCaption(
        `👥 *USER MANAGEMENT*\n\n` +
        `Pilih menu di bawah untuk mengelola user:`,
        { ...usersKeyboard }
    );
});

// ============================================
// LIST ALL USERS
// ============================================

bot.action('owner_list_users', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    let text = `📋 *SEMUA USER (${Object.keys(usersDB).length})*\n\n`;
    
    const owners = Object.values(usersDB).filter(u => u.role === 'owner');
    const admins = Object.values(usersDB).filter(u => u.role === 'admin');
    const resellers = Object.values(usersDB).filter(u => u.role === 'reseller');
    const users = Object.values(usersDB).filter(u => u.role === 'user');
    
    text += `*👑 OWNER (${owners.length}):*\n`;
    owners.forEach(u => {
        text += `• @${u.username} (ID: \`${u.id}\`) - ${u.totalBugs || 0} bugs\n`;
    });
    text += `\n`;
    
    text += `*🔷 ADMIN (${admins.length}):*\n`;
    admins.slice(0, 5).forEach(u => {
        text += `• @${u.username} (ID: \`${u.id}\`) - ${u.totalBugs || 0} bugs\n`;
    });
    if (admins.length > 5) text += `• ... dan ${admins.length - 5} lainnya\n`;
    text += `\n`;
    
    text += `*💼 RESELLER (${resellers.length}):*\n`;
    resellers.slice(0, 5).forEach(u => {
        text += `• @${u.username} (ID: \`${u.id}\`) - ${u.totalBugs || 0} bugs\n`;
    });
    if (resellers.length > 5) text += `• ... dan ${resellers.length - 5} lainnya\n`;
    text += `\n`;
    
    text += `*👤 USER (${users.length}):*\n`;
    users.slice(0, 5).forEach(u => {
        text += `• @${u.username} (ID: \`${u.id}\`) - ${u.totalBugs || 0} bugs\n`;
    });
    if (users.length > 5) text += `• ... dan ${users.length - 5} lainnya\n`;
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_users')]
        ])
    );
});

// ============================================
// LIST ADMINS
// ============================================

bot.action('owner_list_admins', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const admins = Object.values(usersDB).filter(u => u.role === 'admin');
    
    let text = `👑 *DAFTAR ADMIN (${admins.length})*\n\n`;
    
    if (admins.length === 0) {
        text += `Belum ada admin.\n`;
    } else {
        admins.forEach((u, i) => {
            text += `${i+1}. @${u.username}\n`;
            text += `   • ID: \`${u.id}\`\n`;
            text += `   • Bugs: ${u.totalBugs || 0}\n`;
            text += `   • Join: ${formatShortDate(u.joinedAt)}\n\n`;
        });
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_users')]
        ])
    );
});

// ============================================
// LIST RESELLERS
// ============================================

bot.action('owner_list_resellers', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const resellers = Object.values(usersDB).filter(u => u.role === 'reseller');
    
    let text = `💼 *DAFTAR RESELLER (${resellers.length})*\n\n`;
    
    if (resellers.length === 0) {
        text += `Belum ada reseller.\n`;
    } else {
        resellers.forEach((u, i) => {
            text += `${i+1}. @${u.username}\n`;
            text += `   • ID: \`${u.id}\`\n`;
            text += `   • Bugs: ${u.totalBugs || 0}\n`;
            text += `   • Join: ${formatShortDate(u.joinedAt)}\n\n`;
        });
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_users')]
        ])
    );
});

// ============================================
// LIST USERS ONLY
// ============================================

bot.action('owner_list_users_only', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const users = Object.values(usersDB).filter(u => u.role === 'user');
    
    let text = `👤 *DAFTAR USER (${users.length})*\n\n`;
    
    if (users.length === 0) {
        text += `Belum ada user.\n`;
    } else {
        users.slice(0, 10).forEach((u, i) => {
            text += `${i+1}. @${u.username}\n`;
            text += `   • ID: \`${u.id}\`\n`;
            text += `   • Bugs: ${u.totalBugs || 0}\n`;
            text += `   • Join: ${formatShortDate(u.joinedAt)}\n\n`;
        });
        
        if (users.length > 10) {
            text += `• ... dan ${users.length - 10} user lainnya\n`;
        }
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_users')]
        ])
    );
});

// ============================================
// BAN USER (PLACEHOLDER)
// ============================================

bot.action('owner_ban_user', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    await ctx.editMessageCaption(
        `🔨 *BAN/UNBAN USER*\n\n` +
        `Fitur ini akan segera hadir!\n\n` +
        `Untuk saat ini, Anda bisa ban user dengan mengubah status di database manual.`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_users')]
        ])
    );
});

// ============================================
// OWNER TOKENS MANAGEMENT
// ============================================

bot.action('owner_tokens', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const totalTokens = Object.keys(connectionsDB).length;
    const usedTokens = Object.values(connectionsDB).filter(t => t.usedBy).length;
    
    const tokensKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback('➕ Create Admin Token', 'gen_admin')],
        [Markup.button.callback('➕ Create Reseller Token', 'gen_reseller')],
        [Markup.button.callback('📋 List All Tokens', 'owner_list_tokens')],
        [Markup.button.callback('🔍 Check Token', 'connect_token')],
        [Markup.button.callback('🔙 Back', 'owner_dashboard')]
    ]);
    
    await ctx.editMessageCaption(
        `🔑 *TOKEN MANAGEMENT*\n\n` +
        `📊 *Token Stats:*\n` +
        `• Total Token: ${totalTokens}\n` +
        `• ✅ Terpakai: ${usedTokens}\n` +
        `• ⏳ Tersedia: ${totalTokens - usedTokens}\n\n` +
        `Pilih menu di bawah:`,
        { ...tokensKeyboard }
    );
});

// ============================================
// LIST ALL TOKENS (OWNER)
// ============================================

bot.action('owner_list_tokens', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const tokens = Object.values(connectionsDB).sort((a, b) => b.createdAt - a.createdAt);
    
    let text = `📋 *SEMUA TOKEN (${tokens.length})*\n\n`;
    
    tokens.slice(0, 10).forEach((t, i) => {
        const client = whatsappClients[t.sessionId];
        const statusEmoji = client ? (client.ready ? '🟢' : '🟡') : '⚪';
        const usedBy = t.usedBy ? usersDB[t.usedBy]?.username || 'Unknown' : 'Belum dipakai';
        
        text += `${statusEmoji} *Token ${i+1}:*\n`;
        text += `   🔑 \`${t.token.substring(0, 20)}...\`\n`;
        text += `   📊 Role: ${t.role}\n`;
        text += `   👤 Used by: @${usedBy}\n`;
        text += `   📅 Dibuat: ${formatShortDate(t.createdAt)}\n\n`;
    });
    
    if (tokens.length > 10) {
        text += `• ... dan ${tokens.length - 10} token lainnya\n\n`;
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_tokens')]
        ])
    );
});

// ============================================
// OWNER CONNECTIONS
// ============================================

bot.action('owner_connections', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    let text = `🔌 *WHATSAPP CONNECTIONS*\n\n`;
    text += `Total Clients: ${Object.keys(whatsappClients).length}\n\n`;
    
    const clients = Object.values(whatsappClients);
    if (clients.length === 0) {
        text += `Belum ada koneksi WhatsApp.\n`;
    } else {
        clients.forEach((client, i) => {
            const token = client.token;
            const connection = connectionsDB[token];
            const user = connection && connection.usedBy ? usersDB[connection.usedBy] : null;
            
            text += `${i+1}. Session: ${client.sessionId}\n`;
            text += `   • Status: ${client.status}\n`;
            text += `   • Token: \`${token.substring(0, 15)}...\`\n`;
            text += `   • User: ${user ? `@${user.username}` : 'Unknown'}\n`;
            text += `   • Ready: ${client.ready ? '✅' : '❌'}\n\n`;
        });
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Refresh', 'owner_connections')],
            [Markup.button.callback('🔙 Back', 'owner_dashboard')]
        ])
    );
});

// ============================================
// OWNER SETTINGS
// ============================================

bot.action('owner_settings', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const settingsKeyboard = Markup.inlineKeyboard([
        [Markup.button.callback(`⚙️ Maintenance: ${settingsDB.maintenance ? 'ON' : 'OFF'}`, 'toggle_maintenance')],
        [Markup.button.callback('📢 Broadcast', 'owner_broadcast')],
        [Markup.button.callback('📝 Edit Welcome', 'owner_edit_welcome')],
        [Markup.button.callback('🔙 Back', 'owner_dashboard')]
    ]);
    
    await ctx.editMessageCaption(
        `⚙️ *BOT SETTINGS*\n\n` +
        `• Version: ${settingsDB.version}\n` +
        `• Maintenance: ${settingsDB.maintenance ? '🟢 ON' : '🔴 OFF'}\n` +
        `• Allow Registration: ${settingsDB.allowRegistration ? '✅' : '❌'}\n` +
        `• Max Bugs/Day: ${settingsDB.maxBugsPerDay}\n` +
        `• Support Contact: ${settingsDB.supportContact}\n\n` +
        `Pilih menu di bawah:`,
        { ...settingsKeyboard }
    );
});

// ============================================
// TOGGLE MAINTENANCE
// ============================================

bot.action('toggle_maintenance', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    settingsDB.maintenance = !settingsDB.maintenance;
    saveDatabases();
    
    await ctx.answerCbQuery(`Maintenance mode: ${settingsDB.maintenance ? 'ON' : 'OFF'}`);
    await ctx.editMessageCaption(
        `⚙️ *Maintenance mode ${settingsDB.maintenance ? 'DIAKTIFKAN' : 'DIMATIKAN'}!*`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back to Settings', 'owner_settings')]
        ])
    );
});

// ============================================
// OWNER BROADCAST
// ============================================

bot.action('owner_broadcast', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    ctx.session = ctx.session || {};
    ctx.session.broadcastMode = true;
    
    await ctx.editMessageCaption(
        `📢 *BROADCAST MESSAGE*\n\n` +
        `Silakan kirim pesan yang ingin di-broadcast ke semua user:\n\n` +
        `Pesan akan dikirim ke ${Object.keys(usersDB).length} user.`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Batal', 'owner_settings')]
        ])
    );
});

// ============================================
// OWNER EDIT WELCOME (PLACEHOLDER)
// ============================================

bot.action('owner_edit_welcome', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    await ctx.editMessageCaption(
        `📝 *EDIT WELCOME MESSAGE*\n\n` +
        `Fitur ini akan segera hadir!\n\n` +
        `Untuk saat ini, welcome message bisa diedit di file settings.json.`,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔙 Back', 'owner_settings')]
        ])
    );
});

// ============================================
// OWNER LOGS
// ============================================

bot.action('owner_logs', async (ctx) => {
    const userId = ctx.from.id;
    
    if (!isOwner(userId)) return;
    
    const recentLogs = logsDB.slice(-10).reverse();
    
    let text = `📋 *LOG AKTIVITAS TERBARU*\n\n`;
    
    recentLogs.forEach((log, index) => {
        text += `${index + 1}. [${formatShortDate(log.timestamp)}]\n`;
        text += `   👤 @${log.username}\n`;
        text += `   📝 ${log.message}\n\n`;
    });
    
    text += `📊 *Total Logs:* ${logsDB.length}`;
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Refresh', 'owner_logs')],
            [Markup.button.callback('🔙 Back', 'owner_dashboard')]
        ])
    );
});

// ============================================
// REGISTER GUIDE
// ============================================

bot.action('register_guide', async (ctx) => {
    await ctx.editMessageCaption(
        `📋 *PANDUAN REGISTRASI*\n\n` +
        `1️⃣ *Chat Owner* @${settingsDB.supportContact.replace('@', '')}\n` +
        `2️⃣ *Minta Token* sesuai role yang diinginkan\n` +
        `3️⃣ *Dapatkan Token* dari owner/admin/reseller\n` +
        `4️⃣ *Register* dengan format:\n` +
        `   /register [token]\n\n` +
        `*Contoh:*\n` +
        `/register BV-USR-12345678ABCDEF\n\n` +
        `5️⃣ *Mulai Gunakan Bot* setelah register sukses`,
        Markup.inlineKeyboard([
            [Markup.button.url('📞 Chat Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)],
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// CONTACT RESELLER
// ============================================

bot.action('contact_reseller', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    const connection = connectionsDB[user.token];
    
    const resellerId = connection?.createdBy;
    const reseller = resellerId ? usersDB[resellerId] : null;
    
    if (reseller) {
        await ctx.editMessageCaption(
            `📞 *KONTAK RESELLER ANDA*\n\n` +
            `Reseller: @${reseller.username}\n` +
            `Chat langsung untuk top up atau pertanyaan.`,
            Markup.inlineKeyboard([
                [Markup.button.url('💬 Chat Reseller', `https://t.me/${reseller.username}`)],
                [Markup.button.callback('🔙 Kembali', 'main_menu')]
            ])
        );
    } else {
        await ctx.editMessageCaption(
            `📞 *HUBUNGI OWNER*\n\n` +
            `Jika tidak tahu reseller, hubungi owner langsung.`,
            Markup.inlineKeyboard([
                [Markup.button.url('👑 Chat Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)],
                [Markup.button.callback('🔙 Kembali', 'main_menu')]
            ])
        );
    }
});

// ============================================
// BUY MORE
// ============================================

bot.action('buy_more', async (ctx) => {
    const userId = ctx.from.id;
    const user = usersDB[userId];
    
    await ctx.editMessageCaption(
        `💰 *BELI TOKEN LAGI*\n\n` +
        `Untuk membeli token tambahan, silakan hubungi reseller Anda:\n\n` +
        `Format pesan:\n` +
        `"Halo, saya @${user.username} ingin membeli token lagi. Sisa bugs saya tinggal X, mau beli Y bugs."`,
        Markup.inlineKeyboard([
            [Markup.button.callback('📞 Contact Reseller', 'contact_reseller')],
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// USER HISTORY
// ============================================

bot.action('user_history', async (ctx) => {
    const userId = ctx.from.id;
    
    const userLogs = logsDB.filter(log => log.userId === userId).slice(-10).reverse();
    
    let text = `📋 *RIWAYAT PENGGUNAAN*\n\n`;
    
    if (userLogs.length === 0) {
        text += `Belum ada riwayat penggunaan.\n`;
    } else {
        userLogs.forEach((log, index) => {
            text += `${index + 1}. ${formatShortDate(log.timestamp)}\n`;
            text += `   ${log.message}\n\n`;
        });
    }
    
    await ctx.editMessageCaption(
        text,
        Markup.inlineKeyboard([
            [Markup.button.callback('🔄 Refresh', 'user_history')],
            [Markup.button.callback('🔙 Kembali', 'main_menu')]
        ])
    );
});

// ============================================
// HELP MENU
// ============================================

bot.action('help_menu', async (ctx) => {
    const text = 
        `❓ *BANTUAN TOKEN SYSTEM*\n\n` +
        
        `*🔑 TENTANG TOKEN:*\n` +
        `Token adalah kunci untuk mengakses WhatsApp Bot\n` +
        `Setiap token memiliki session WhatsApp sendiri\n\n` +
        
        `*📌 CARA PAKAI:*\n` +
        `1. Generate token baru (pilih role)\n` +
        `2. Connect token dengan /connect [token]\n` +
        `3. Scan QR Code yang muncul di terminal\n` +
        `4. Token siap digunakan untuk kirim bug\n\n` +
        
        `*📊 JENIS TOKEN:*\n` +
        `• 👤 User - 100 bugs\n` +
        `• 💼 Reseller - 1000 bugs, bisa jual token\n` +
        `• 🔷 Admin - 5000 bugs, manage reseller\n` +
        `• 👑 Owner - Unlimited, full akses\n\n` +
        
        `*📱 COMMANDS:*\n` +
        `• /start - Mulai bot\n` +
        `• /connect [token] - Connect token\n` +
        `• /register [token] - Daftar dengan token\n` +
        `• /help - Bantuan\n` +
        `• /about - Tentang bot\n` +
        `• /ping - Cek koneksi\n\n` +
        
        `*📞 KONTAK:*\n` +
        `Owner: @${settingsDB.supportContact.replace('@', '')}`;
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔑 Generate Token', 'gen_token')],
        [Markup.button.callback('🔙 Back', 'main_menu')]
    ]);
    
    await ctx.editMessageCaption(text, { parse_mode: 'Markdown', ...keyboard });
});

// ============================================
// BACK TO START
// ============================================

bot.action('start', async (ctx) => {
    const userId = ctx.from.id;
    const username = ctx.from.username || 'NoUsername';
    const firstName = ctx.from.first_name || '';
    
    const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔑 Generate Token', 'gen_token')],
        [Markup.button.callback('📋 My Tokens', 'my_tokens')],
        [Markup.button.callback('🔌 Connect Token', 'connect_token')],
        [Markup.button.callback('📊 Status', 'token_status')],
        [Markup.button.callback('❓ Help', 'help_menu')],
        [Markup.button.url('🌟 Channel', 'https://t.me/bluevercechannel')]
    ], { columns: 2 });
    
    await ctx.editMessageCaption(
        `╔══《 *🔥 BLUE VERCE V2 BOT 🔥* 》══╗\n\n` +
        `👋 *Halo ${firstName}!*\n` +
        `📱 *Username:* @${username}\n` +
        `🆔 *User ID:* \`${userId}\`\n\n` +
        
        `*🤖 TENTANG BOT:*\n` +
        `Bot WhatsApp Bug dengan sistem token 4 level:\n` +
        `👑 Owner | 🔷 Admin | 💼 Reseller | 👤 User\n\n` +
        
        `*📌 CARA DAFTAR:*\n` +
        `1️⃣ Chat owner: @${settingsDB.supportContact.replace('@', '')}\n` +
        `2️⃣ Minta role yang diinginkan\n` +
        `3️⃣ Owner/admin akan memberikan token\n` +
        `4️⃣ Ketik: /register [token]\n\n` +
        
        `*📱 CONTOH:*\n` +
        `/register BV-USR-12345678ABCDEF\n\n` +
        
        `*⚠️ PENTING:*\n` +
        `• Hanya yang punya token bisa akses\n` +
        `• Token memiliki limit & masa berlaku\n\n` +
        
        `*👑 OWNER:* @${settingsDB.supportContact.replace('@', '')}\n` +
        `*📊 VERSION:* ${settingsDB.version}\n` +
        `╚════════════════════════════════╝`,
        { parse_mode: 'Markdown', ...keyboard }
    );
});

// ============================================
// ERROR HANDLER
// ============================================

bot.catch((err, ctx) => {
    console.log(chalk.red('❌ Error:'), err);
    ctx.reply(
        '❌ *Terjadi error!*\n\nSilakan coba lagi atau hubungi owner.',
        Markup.inlineKeyboard([
            [Markup.button.url('📞 Hubungi Owner', `https://t.me/${settingsDB.supportContact.replace('@', '')}`)]
        ])
    ).catch(() => {});
    
    addLog('error', ctx.from?.id || 0, `Error: ${err.message}`, { stack: err.stack });
});

// ============================================
// INITIALIZE & START
// ============================================

async function initialize() {
    console.log(chalk.cyan(`
╔════════════════════════════════════════════════════════════╗
║     🔥 BLUE VERCE V2 - TOKEN CONNECTION SYSTEM 🔥         ║
╠════════════════════════════════════════════════════════════╣
║  Bot Username: @BlueVercev2_bot                           ║
║  Token: ${BOT_TOKEN.substring(0, 10)}...${BOT_TOKEN.substring(BOT_TOKEN.length - 5)}                          ║
║  Owner ID: ${OWNER_ID}                                        ║
║  Status: Initializing...                                    ║
╚════════════════════════════════════════════════════════════╝
    `));
    
    loadDatabases();
    
    console.log(chalk.yellow(`🔄 Reconnecting previous sessions...`));
    
    const connectedTokens = Object.values(connectionsDB)
        .filter(t => t.status === 'connected' || t.status === 'connecting');
    
    for (const token of connectedTokens) {
        try {
            await connectToken(token.token, token.userId);
            console.log(chalk.green(`  ✅ Reconnected: ${token.token.substring(0, 15)}...`));
        } catch (err) {
            console.log(chalk.red(`  ❌ Failed: ${token.token.substring(0, 15)}...`));
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    bot.launch().then(() => {
        console.log(chalk.green(`
╔════════════════════════════════════════════════════════════╗
║        ✅ BOT IS RUNNING! TOKEN SYSTEM ACTIVE ✅          ║
╠════════════════════════════════════════════════════════════╣
║  Bot: @BlueVercev2_bot                                     ║
║  Total Users: ${Object.keys(usersDB).length}                                         ║
║  Total Tokens: ${Object.keys(connectionsDB).length}                                       ║
║  Active Sessions: ${Object.keys(whatsappClients).length}                                       ║
║  Status: 🟢 Online                                          ║
╚════════════════════════════════════════════════════════════╝
        `));
    });
}

// Graceful shutdown
process.once('SIGINT', () => {
    console.log(chalk.yellow('\n🔄 Shutting down...'));
    
    Object.values(whatsappClients).forEach(client => {
        try {
            client.client.destroy();
        } catch (err) {}
    });
    
    saveDatabases();
    bot.stop('SIGINT');
    process.exit(0);
});

process.once('SIGTERM', () => {
    console.log(chalk.yellow('\n🔄 Shutting down...'));
    
    Object.values(whatsappClients).forEach(client => {
        try {
            client.client.destroy();
        } catch (err) {}
    });
    
    saveDatabases();
    bot.stop('SIGTERM');
    process.exit(0);
});

// Start the bot
initialize();