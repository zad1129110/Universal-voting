let heartbeatInterval = null;

async function performHeartbeat() {
    try {
        const timestamp = new Date().toISOString();
        
        const { error } = await supabase
            .from('heartbeat')
            .upsert([{ id: 1, last_ping: timestamp }]);

        if (error) {
            console.error('Heartbeat error:', error);
            
            if (window.telegramBot) {
                await window.telegramBot.notifyError(`Heartbeat failed: ${error.message}`);
            }
            return false;
        }

        console.log('Heartbeat ping sent:', timestamp);
        
        if (window.telegramBot) {
            await window.telegramBot.processTelegramUpdates();
        }

        return true;
    } catch (error) {
        console.error('Heartbeat exception:', error);
        
        if (window.telegramBot) {
            await window.telegramBot.notifyError(`Heartbeat exception: ${error.message}`);
        }
        
        return false;
    }
}

function startHeartbeat(intervalMs = 120000) {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
    }
    
    performHeartbeat();
    
    heartbeatInterval = setInterval(performHeartbeat, intervalMs);
    
    console.log(`Heartbeat started with ${intervalMs / 1000} second interval`);
}

function stopHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
        console.log('Heartbeat stopped');
    }
}

if (typeof window !== 'undefined') {
    window.heartbeat = {
        start: startHeartbeat,
        stop: stopHeartbeat,
        perform: performHeartbeat
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => startHeartbeat(120000));
    } else {
        startHeartbeat(120000);
    }
}
