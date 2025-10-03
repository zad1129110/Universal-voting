const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const TELEGRAM_BOT_TOKEN_A = process.env.TELEGRAM_BOT_TOKEN_A;
const TELEGRAM_BOT_TOKEN_B = process.env.TELEGRAM_BOT_TOKEN_B;
const TELEGRAM_ADMIN_CHAT_ID = '7034170196';
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://sawbrjcotisqhjwhrick.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY;

console.log('🤖 Bot A Token:', TELEGRAM_BOT_TOKEN_A ? 'Configured ✅' : 'Missing ❌');
console.log('🤖 Bot B Token:', TELEGRAM_BOT_TOKEN_B ? 'Configured ✅' : 'Missing ❌');
console.log('📦 Supabase Key:', SUPABASE_KEY ? 'Configured ✅' : 'Missing ❌');
console.log('👤 Admin Chat ID:', TELEGRAM_ADMIN_CHAT_ID);

app.post(['/api/telegram-send', '/.netlify/functions/telegram-send'], async (req, res) => {
    const { message, chatId, botType } = req.body;
    const botToken = botType === 'B' ? TELEGRAM_BOT_TOKEN_B : TELEGRAM_BOT_TOKEN_A;
    
    if (!botToken || !chatId) {
        return res.status(400).json({ error: 'Missing required parameters' });
    }

    try {
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: chatId || TELEGRAM_ADMIN_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post(['/api/telegram-get-upd', '/api/telegram-get-updates', '/.netlify/functions/telegram-get-upd', '/.netlify/functions/telegram-get-updates'], async (req, res) => {
    const { offset, botType } = req.body || {};
    const botToken = botType === 'B' ? TELEGRAM_BOT_TOKEN_B : TELEGRAM_BOT_TOKEN_A;
    
    if (!botToken) {
        return res.status(500).json({ error: 'Bot token not configured' });
    }

    try {
        const url = `https://api.telegram.org/bot${botToken}/getUpdates?offset=${offset || 0}&timeout=30`;
        const response = await fetch(url);
        const data = await response.json();
        
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post(['/api/telegram-handle', '/.netlify/functions/telegram-handle'], async (req, res) => {
    const { command, args, chatId } = req.body;
    
    if (chatId.toString() !== TELEGRAM_ADMIN_CHAT_ID) {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    try {
        let message = '';

        switch (command) {
            case '/status':
                const settings = await supabaseQuery('election_settings', { select: '*' });
                const status = settings[0]?.voting_enabled ? '🟢 Active' : '🔴 Inactive';
                message = `📊 <b>Election Status</b>\n\nStatus: ${status}`;
                break;
            
            case '/help':
                message = '🤖 <b>Available Commands</b>\n\n/status - Election status\n/votes - Vote counts\n/help - This message';
                break;
            
            default:
                message = `❓ Unknown command: ${command}`;
        }

        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_A}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post(['/api/heartbeat', '/.netlify/functions/heartbeat'], async (req, res) => {
    try {
        const timestamp = new Date().toISOString();
        
        const response = await fetch(`${SUPABASE_URL}/rest/v1/heartbeat`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify({
                id: 1,
                last_ping: timestamp
            })
        });

        let data = null;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const text = await response.text();
            if (text && text.trim()) {
                data = JSON.parse(text);
            }
        }
        
        res.json({ success: response.ok, timestamp, data });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post(['/api/sql-query', '/.netlify/functions/sql-query'], async (req, res) => {
    const { query, chatId } = req.body;
    
    if (!chatId || chatId.toString() !== TELEGRAM_ADMIN_CHAT_ID) {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/execute_sql`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query_text: query })
        });

        const data = await response.json();
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

async function supabaseQuery(table, options = {}) {
    let url = `${SUPABASE_URL}/rest/v1/${table}`;
    if (options.select) url += `?select=${options.select}`;
    if (options.eq) url += `${options.select ? '&' : '?'}${options.eq.field}=eq.${options.eq.value}`;
    
    const response = await fetch(url, {
        headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`
        }
    });
    return response.json();
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

let heartbeatInterval = null;

async function sendHeartbeatNotification(status) {
    if (!TELEGRAM_BOT_TOKEN_A) return;
    
    const message = status === 'active' 
        ? '💚 Heartbeat Active - System Online\n🌐 Web app is running\n📡 All systems operational'
        : '❤️ Heartbeat Ping Successful\n🗄️ Database connection active\n⏰ ' + new Date().toLocaleString();
    
    try {
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_A}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_ADMIN_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
    } catch (error) {
        console.error('Failed to send heartbeat notification:', error);
    }
}

async function performHeartbeat() {
    try {
        const timestamp = new Date().toISOString();
        const response = await fetch(`${SUPABASE_URL}/rest/v1/heartbeat`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify({
                id: 1,
                last_ping: timestamp
            })
        });

        if (response.ok) {
            console.log(`💚 Heartbeat successful at ${new Date().toLocaleString()}`);
            await sendHeartbeatNotification('ping');
        } else {
            console.log(`💛 Heartbeat sent but table may not exist (${response.status})`);
        }
    } catch (error) {
        console.error('💔 Heartbeat failed:', error.message);
    }
}

function startHeartbeatSystem() {
    performHeartbeat();
    
    heartbeatInterval = setInterval(performHeartbeat, 2 * 60 * 60 * 1000);
    
    console.log('💚 Heartbeat system started - pinging every 2 hours');
}

app.listen(PORT, '0.0.0.0', async () => {
    console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
    console.log(`📡 API endpoints available at /api/*`);
    
    startHeartbeatSystem();
    
    await sendHeartbeatNotification('active');
});
