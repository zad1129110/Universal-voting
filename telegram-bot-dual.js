let TELEGRAM_ADMIN_CHAT_ID = '';
let BOT_A_ACTIVE = false;
let BOT_B_ACTIVE = false;

function initializeTelegramConfig() {
    if (typeof window !== 'undefined' && window.ENV) {
        TELEGRAM_ADMIN_CHAT_ID = window.ENV.TELEGRAM_ADMIN_CHAT_ID || '';
    }
}

if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeTelegramConfig);
    } else {
        initializeTelegramConfig();
    }
}

let lastUpdateIdA = 0;
let lastUpdateIdB = 0;
let isNotificationsEnabled = true;
let telegramPollingIntervalA = null;
let telegramPollingIntervalB = null;

function getApiEndpoint(functionName) {
    return `/api/${functionName}`;
}

async function sendTelegramMessage(message, chatId = TELEGRAM_ADMIN_CHAT_ID, botType = 'A') {
    if (!chatId) {
        console.error('Chat ID not configured');
        return false;
    }

    try {
        const endpoint = getApiEndpoint('telegram-send');
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                chatId: chatId,
                botType: botType
            })
        });

        const data = await response.json();
        return data.ok || data.result;
    } catch (error) {
        console.error('Error sending Telegram message:', error);
        return false;
    }
}

async function getTelegramUpdates(botType = 'A') {
    try {
        const endpoint = getApiEndpoint('telegram-get-upd');
        const offset = botType === 'A' ? lastUpdateIdA : lastUpdateIdB;
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                offset: offset + 1,
                botType: botType
            })
        });

        const data = await response.json();

        if (data.ok && data.result && data.result.length > 0) {
            const lastUpdate = data.result[data.result.length - 1];
            if (botType === 'A') {
                lastUpdateIdA = lastUpdate.update_id;
            } else {
                lastUpdateIdB = lastUpdate.update_id;
            }
            return data.result;
        }

        return [];
    } catch (error) {
        console.error(`Error getting Telegram updates (Bot ${botType}):`, error);
        return [];
    }
}

async function handleTelegramCommand(command, args, chatId) {
    if (chatId.toString() !== TELEGRAM_ADMIN_CHAT_ID.toString()) {
        await sendTelegramMessage('⛔ Unauthorized access. You are not an admin.', chatId);
        return;
    }

    try {
        await sendTelegramMessage(`⚡ Executing: ${command}...`);
        
        const cmd = command.replace(/_/g, '_').toLowerCase();
        
        switch (cmd) {
            case '/start':
            case '/help':
                await handleHelpCommand();
                break;
            case '/status':
            case '/election_status':
                await handleStatusCommand();
                break;
            case '/votes':
            case '/vote_count':
                await handleVotesCommand();
                break;
            case '/candidates':
            case '/list_candidates':
                await handleListCandidatesCommand();
                break;
            case '/add_candidate':
                await handleAddCandidateCommand(args);
                break;
            case '/remove_candidate':
            case '/delete_candidate':
                await handleRemoveCandidateCommand(args);
                break;
            case '/edit_candidate':
                await handleEditCandidateCommand(args);
                break;
            case '/toggle_voting':
            case '/toggle_election':
                await handleToggleElectionCommand(args);
                break;
            case '/reset_votes':
            case '/clear_votes':
                await handleResetVotesCommand();
                break;
            case '/reset_election':
                await handleResetElectionCommand();
                break;
            case '/settings':
            case '/get_settings':
                await handleSettingsCommand();
                break;
            case '/update_setting':
            case '/change_setting':
                await handleChangeSettingCommand(args);
                break;
            case '/voters':
            case '/list_voters':
                await handleListVotersCommand();
                break;
            case '/results':
            case '/show_results':
                await handleResultsCommand();
                break;
            case '/toggle_results':
                await handleToggleResultsCommand(args);
                break;
            case '/analytics':
            case '/get_analytics':
                await handleAnalyticsCommand();
                break;
            case '/logs':
            case '/audit_logs':
                await handleAuditLogsCommand();
                break;
            case '/errors':
            case '/show_errors':
                await handleErrorsCommand();
                break;
            case '/heartbeat':
            case '/ping':
                await handleHeartbeatCommand();
                break;
            case '/db_status':
            case '/database_status':
                await handleDbStatusCommand();
                break;
            case '/sql':
            case '/run_sql':
            case '/sql_query':
                await handleSQLQueryCommand(args);
                break;
            case '/backup':
            case '/export_data':
                await handleBackupCommand();
                break;
            case '/themes':
            case '/list_themes':
                await handleListThemesCommand();
                break;
            case '/apply_theme':
            case '/change_theme':
                await handleApplyThemeCommand(args);
                break;
            case '/winners':
            case '/list_winners':
                await handleListWinnersCommand();
                break;
            case '/declare_winner':
            case '/add_winner':
                await handleDeclareWinnerCommand(args);
                break;
            case '/storage':
            case '/list_files':
                await handleStorageCommand();
                break;
            case '/upload_file':
                await handleUploadFileCommand(args);
                break;
            case '/delete_file':
                await handleDeleteFileCommand(args);
                break;
            case '/notify':
            case '/toggle_notifications':
                await handleNotifyCommand(args);
                break;
            case '/bot_status':
                await handleBotStatusCommand();
                break;
            case '/notify_on':
                await handleNotifyCommand('on');
                break;
            case '/notify_off':
                await handleNotifyCommand('off');
                break;
            case '/toggle_voting_on':
                await handleToggleElectionCommand('on');
                break;
            case '/toggle_voting_off':
                await handleToggleElectionCommand('off');
                break;
            case '/toggle_results_on':
                await handleToggleResultsCommand('on');
                break;
            case '/toggle_results_off':
                await handleToggleResultsCommand('off');
                break;
            case '/error':
            case '/recent_errors':
                await handleErrorsCommand();
                break;
            case '/list_students':
                await handleListStudentsCommand();
                break;
            case '/upload_csv':
                await handleUploadCSVCommand();
                break;
            case '/storage_usage':
                await handleStorageUsageCommand();
                break;
            case '/ai':
            case '/ai_prediction':
                await handleAIPredictionCommand();
                break;
            case '/notify_message':
                await handleNotifyMessageCommand(args);
                break;
            case '/theme':
                await handleListThemesCommand();
                break;
            case '/timezone':
                await handleTimezoneCommand(args);
                break;
            case '/schedule_voting_start':
                await handleScheduleVotingCommand('start', args);
                break;
            case '/schedule_voting_end':
                await handleScheduleVotingCommand('end', args);
                break;
            case '/candidate':
                await handleListCandidatesCommand();
                break;
            default:
                await sendTelegramMessage(`❓ Unknown command: ${command}\n\nUse /help to see all available commands.`);
        }
    } catch (error) {
        console.error('Error handling command:', error);
        await sendTelegramMessage(`❌ Error executing command: ${error.message}`);
    }
}

async function handleHelpCommand() {
    const helpMessage = `
🤖 <b>Election Bot Commands</b>

<b>📊 Election Management</b>
/status - Election status overview
/toggle_voting_on - Start voting
/toggle_voting_off - Stop voting
/reset_election - Reset entire election

<b>👥 Candidates</b>
/candidate - List all candidates
/add_candidate Name|Position - Add candidate
/remove_candidate Name - Remove candidate

<b>🗳️ Voting & Results</b>
/votes - Vote count per candidate
/voters - List all voters
/results - Show election results
/reset_votes - Clear all votes
/toggle_results_on - Show results
/toggle_results_off - Hide results

<b>👨‍🎓 Students</b>
/list_students - List students (CSV format)
/upload_csv - Upload students CSV

<b>🏆 Winners</b>
/winners - List declared winners
/declare_winner ID|Position - Declare winner

<b>⚙️ Settings</b>
/settings - Show all settings
/timezone - List timezones
/timezone UTC - Set timezone
/schedule_voting_start - Set voting start time
/schedule_voting_end - Set voting end time

<b>🎨 Themes</b>
/theme - List available themes
/apply_theme theme_name - Apply theme

<b>📊 Analytics</b>
/analytics - Voting analytics
/ai - AI prediction

<b>📋 Logs & Errors</b>
/logs - Recent audit logs (last 10)
/error - Show recent errors

<b>💾 Storage</b>
/storage - List storage files
/storage_usage - Storage space usage
/backup - Export all data

<b>💬 Notifications</b>
/notify_on - Enable notifications
/notify_off - Disable notifications
/notify_message - Set notification message

<b>🔧 System</b>
/heartbeat - Manual ping
/bot_status - Bot status
/db_status - Database status
/help - Show this message

<i>Use underscores _ instead of spaces</i>
    `.trim();

    await sendTelegramMessage(helpMessage);
}

async function handleStatusCommand() {
    try {
        const { data: settings } = await supabase
            .from('election_settings')
            .select('*')
            .single();

        const { count: totalVotes } = await supabase
            .from('votes')
            .select('*', { count: 'exact', head: true });

        const { data: candidates } = await supabase
            .from('candidates')
            .select('*');

        const status = settings?.voting_enabled ? '🟢 Active' : '🔴 Inactive';
        const message = `
📊 <b>Election Status</b>

Status: ${status}
Total Votes: ${totalVotes || 0}
Total Candidates: ${candidates?.length || 0}
Results Visible: ${settings?.results_visible ? '✅' : '❌'}

Start: ${settings?.voting_start_time ? new Date(settings.voting_start_time).toLocaleString() : 'Not set'}
End: ${settings?.voting_end_time ? new Date(settings.voting_end_time).toLocaleString() : 'Not set'}
        `.trim();

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleVotesCommand() {
    try {
        const { data: candidates } = await supabase
            .from('candidates')
            .select('*')
            .order('vote_count', { ascending: false });

        if (!candidates || candidates.length === 0) {
            await sendTelegramMessage('📊 No candidates found.');
            return;
        }

        let message = '📊 <b>Vote Count</b>\n\n';
        candidates.forEach((candidate, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '▪️';
            message += `${medal} ${candidate.name} (${candidate.position}): ${candidate.vote_count || 0} votes\n`;
        });

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleListCandidatesCommand() {
    try {
        const { data: candidates } = await supabase
            .from('candidates')
            .select('*')
            .order('position', { ascending: true });

        if (!candidates || candidates.length === 0) {
            await sendTelegramMessage('📋 No candidates found.');
            return;
        }

        let message = '📋 <b>Candidates List</b>\n\n';
        let currentPosition = '';
        
        candidates.forEach((candidate) => {
            if (candidate.position !== currentPosition) {
                currentPosition = candidate.position;
                message += `\n<b>${currentPosition}</b>\n`;
            }
            message += `• ${candidate.name} (ID: ${candidate.id})\n`;
        });

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleAddCandidateCommand(args) {
    if (!args || !args.includes('|')) {
        await sendTelegramMessage('❌ Usage: /add_candidate Name|Position\nExample: /add_candidate John_Doe|President');
        return;
    }

    const [name, position] = args.split('|').map(s => s.trim().replace(/_/g, ' '));

    try {
        const { error } = await supabase
            .from('candidates')
            .insert([{
                name: name,
                position: position,
                vote_count: 0,
                image_url: 'https://via.placeholder.com/150'
            }]);

        if (error) throw error;

        await logAuditAction('ADD_CANDIDATE', 'telegram_admin', `Added: ${name} - ${position}`);
        await sendTelegramMessage(`✅ Candidate "${name}" added to ${position} position.`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleRemoveCandidateCommand(args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage('❌ Usage: /remove_candidate CandidateName\nExample: /remove_candidate John_Doe');
        return;
    }

    const candidateName = args.trim().replace(/_/g, ' ');

    try {
        const { error } = await supabase
            .from('candidates')
            .delete()
            .eq('name', candidateName);

        if (error) throw error;

        await logAuditAction('REMOVE_CANDIDATE', 'telegram_admin', `Removed: ${candidateName}`);
        await sendTelegramMessage(`✅ Candidate "${candidateName}" removed successfully.`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleToggleElectionCommand(args) {
    const action = args?.toLowerCase().trim();
    if (action !== 'on' && action !== 'off') {
        await sendTelegramMessage('❌ Usage: /toggle_voting on OR /toggle_voting off');
        return;
    }

    try {
        const enabled = action === 'on';
        const { error } = await supabase
            .from('election_settings')
            .update({ voting_enabled: enabled })
            .eq('id', 1);

        if (error) throw error;

        await logAuditAction('TOGGLE_ELECTION', 'telegram_admin', `Voting ${enabled ? 'enabled' : 'disabled'}`);
        await sendTelegramMessage(`✅ Voting ${enabled ? '🟢 enabled' : '🔴 disabled'} successfully.`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleToggleResultsCommand(args) {
    const action = args?.toLowerCase().trim();
    if (action !== 'on' && action !== 'off') {
        await sendTelegramMessage('❌ Usage: /toggle_results on OR /toggle_results off');
        return;
    }

    try {
        const visible = action === 'on';
        const { error } = await supabase
            .from('election_settings')
            .upsert({ 
                setting_key: 'results_visible', 
                setting_value: visible ? 'true' : 'false'
            }, { 
                onConflict: 'setting_key' 
            });

        if (error) throw error;

        await logAuditAction('TOGGLE_RESULTS', 'telegram_admin', `Results display ${visible ? 'enabled' : 'disabled'}`);
        await sendTelegramMessage(`✅ Results display ${visible ? '🟢 enabled' : '🔴 disabled'} successfully.\n\nVoters will ${visible ? 'now see election results and winners' : 'now see regular candidate list'}.`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleResetVotesCommand() {
    try {
        await supabase.from('votes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        
        await supabase
            .from('candidates')
            .update({ vote_count: 0 })
            .neq('id', '00000000-0000-0000-0000-000000000000');

        await logAuditAction('RESET_VOTES', 'telegram_admin', 'All votes reset');
        await sendTelegramMessage('✅ All votes have been reset successfully.');
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleSQLQueryCommand(args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage('❌ Usage: /sql SELECT * FROM candidates\n\n⚠️ Use with caution! Only SELECT queries recommended.');
        return;
    }

    try {
        const endpoint = getApiEndpoint('sql-query');
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: args.trim(),
                chatId: TELEGRAM_ADMIN_CHAT_ID
            })
        });

        const data = await response.json();
        
        if (data.success) {
            const resultStr = JSON.stringify(data.data, null, 2);
            await sendTelegramMessage(`✅ <b>SQL Query Result:</b>\n\n<code>${resultStr.substring(0, 3000)}</code>`);
        } else {
            await sendTelegramMessage(`❌ SQL Error: ${data.error || 'Unknown error'}`);
        }
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleSettingsCommand() {
    try {
        const { data: settings } = await supabase
            .from('election_settings')
            .select('*')
            .single();

        if (!settings) {
            await sendTelegramMessage('❌ No settings found');
            return;
        }

        const message = `
⚙️ <b>Election Settings</b>

Voting Enabled: ${settings.voting_enabled ? '✅' : '❌'}
Results Visible: ${settings.results_visible ? '✅' : '❌'}
Theme: ${settings.theme || 'default'}
        `.trim();

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleApplyThemeCommand(args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage('❌ Usage: /apply_theme theme_name\nUse /themes to see available themes');
        return;
    }

    const themeName = args.trim().toLowerCase().replace(/ /g, '_');

    try {
        if (typeof applyTheme === 'function') {
            await applyTheme(themeName);
            await sendTelegramMessage(`✅ Theme "${themeName}" applied successfully!`);
        } else {
            await sendTelegramMessage('❌ Theme system not available');
        }
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleListThemesCommand() {
    const themesList = Object.keys(themes || {}).join(', ');
    await sendTelegramMessage(`🎨 <b>Available Themes:</b>\n\n${themesList || 'No themes available'}\n\nUse: /apply_theme theme_name`);
}

async function handleHeartbeatCommand() {
    try {
        const timestamp = new Date().toISOString();
        const { error } = await supabase
            .from('heartbeat')
            .upsert([{ id: 1, last_ping: timestamp }]);

        if (error) throw error;

        await sendTelegramMessage(`✅ Heartbeat successful at ${new Date().toLocaleString()}`);
    } catch (error) {
        await sendTelegramMessage(`❌ Heartbeat failed: ${error.message}`);
    }
}

async function handleDbStatusCommand() {
    try {
        const { data, error } = await supabase
            .from('election_settings')
            .select('id')
            .limit(1);

        if (error) throw error;

        const { data: heartbeat } = await supabase
            .from('heartbeat')
            .select('last_ping')
            .single();

        const lastPing = heartbeat?.last_ping ? new Date(heartbeat.last_ping).toLocaleString() : 'Never';

        await sendTelegramMessage(`✅ <b>Database Status</b>\n\nConnection: Active\nLast Heartbeat: ${lastPing}`);
    } catch (error) {
        await sendTelegramMessage(`❌ Database connection failed: ${error.message}`);
    }
}

async function handleBackupCommand() {
    try {
        const { data: candidates } = await supabase.from('candidates').select('*');
        const { data: votes } = await supabase.from('votes').select('*');

        const backup = {
            timestamp: new Date().toISOString(),
            candidates: candidates || [],
            votes: votes || [],
            totalVotes: votes?.length || 0
        };

        const backupJson = JSON.stringify(backup, null, 2);
        
        await sendTelegramMessage(`📦 <b>Database Backup</b>\n\nTimestamp: ${backup.timestamp}\nCandidates: ${backup.candidates.length}\nVotes: ${backup.totalVotes}\n\n<code>${backupJson.substring(0, 2500)}</code>`);
    } catch (error) {
        await sendTelegramMessage(`❌ Backup failed: ${error.message}`);
    }
}

async function handleBotStatusCommand() {
    const statusA = BOT_A_ACTIVE ? '✅ Active' : '❌ Inactive';
    const statusB = BOT_B_ACTIVE ? '✅ Active' : '❌ Inactive';
    
    await sendTelegramMessage(`
🤖 <b>Bot Status</b>

<b>Bot A (Commands):</b> ${statusA}
Last Update ID: ${lastUpdateIdA}

<b>Bot B (Notifications):</b> ${statusB}
Last Update ID: ${lastUpdateIdB}

<b>Notifications:</b> ${isNotificationsEnabled ? '🔔 Enabled' : '🔕 Disabled'}
    `.trim());
}

async function handleNotifyCommand(args) {
    const action = args?.toLowerCase().trim();
    if (action !== 'on' && action !== 'off') {
        await sendTelegramMessage('❌ Usage: /notify on OR /notify off');
        return;
    }

    isNotificationsEnabled = action === 'on';
    await sendTelegramMessage(`✅ Notifications ${isNotificationsEnabled ? '🔔 enabled' : '🔕 disabled'}.`);
}

async function handleErrorsCommand() {
    try {
        const { data: logs } = await supabase
            .from('audit_logs')
            .select('*')
            .eq('action', 'ERROR')
            .order('timestamp', { ascending: false })
            .limit(5);

        if (!logs || logs.length === 0) {
            await sendTelegramMessage('✅ No recent errors found.');
            return;
        }

        let message = '❌ <b>Last 5 Errors</b>\n\n';
        logs.forEach((log, index) => {
            message += `${index + 1}. ${new Date(log.timestamp).toLocaleString()}\n${log.details}\n\n`;
        });

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleAuditLogsCommand() {
    try {
        const { data: logs } = await supabase
            .from('audit_logs')
            .select('*')
            .order('timestamp', { ascending: false })
            .limit(10);

        if (!logs || logs.length === 0) {
            await sendTelegramMessage('📋 No recent activity.');
            return;
        }

        let message = '📋 <b>Recent Activity</b>\n\n';
        logs.forEach((log) => {
            const icon = log.action.includes('ERROR') ? '❌' : 
                        log.action.includes('VOTE') ? '🗳️' : 
                        log.action.includes('LOGIN') ? '🔐' : '📝';
            message += `${icon} ${log.action}\n${log.performed_by} - ${new Date(log.timestamp).toLocaleString()}\n\n`;
        });

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function logAuditAction(action, performedBy, details) {
    try {
        await supabase
            .from('audit_logs')
            .insert([{
                action: action,
                performed_by: performedBy,
                details: details,
                timestamp: new Date().toISOString()
            }]);
    } catch (error) {
        console.error('Error logging audit action:', error);
    }
}

async function notifyVoteCast(candidateName, matricNumber) {
    if (!isNotificationsEnabled) return;
    
    const message = `🗳️ <b>New Vote Cast</b>\n\nCandidate: ${candidateName}\nVoter: ${matricNumber}\nTime: ${new Date().toLocaleString()}`;
    await sendTelegramMessage(message, TELEGRAM_ADMIN_CHAT_ID, 'B');
}

async function processTelegramUpdates(botType = 'A') {
    const updates = await getTelegramUpdates(botType);
    
    for (const update of updates) {
        if (update.message && update.message.text) {
            const text = update.message.text.trim();
            const chatId = update.message.chat.id;
            
            if (text.startsWith('/')) {
                const [command, ...argsParts] = text.split(' ');
                const args = argsParts.join(' ');
                await handleTelegramCommand(command.toLowerCase(), args, chatId);
            }
        }
    }
}

function startTelegramPolling(botType = 'A', intervalMs = 60000) {
    if (botType === 'A') {
        if (telegramPollingIntervalA) {
            clearInterval(telegramPollingIntervalA);
        }
        
        telegramPollingIntervalA = setInterval(async () => {
            await processTelegramUpdates('A');
        }, intervalMs);
        
        BOT_A_ACTIVE = true;
        processTelegramUpdates('A');
    } else {
        if (telegramPollingIntervalB) {
            clearInterval(telegramPollingIntervalB);
        }
        
        telegramPollingIntervalB = setInterval(async () => {
            await processTelegramUpdates('B');
        }, intervalMs);
        
        BOT_B_ACTIVE = true;
        processTelegramUpdates('B');
    }
}

function stopTelegramPolling(botType = 'A') {
    if (botType === 'A') {
        if (telegramPollingIntervalA) {
            clearInterval(telegramPollingIntervalA);
            telegramPollingIntervalA = null;
            BOT_A_ACTIVE = false;
        }
    } else {
        if (telegramPollingIntervalB) {
            clearInterval(telegramPollingIntervalB);
            telegramPollingIntervalB = null;
            BOT_B_ACTIVE = false;
        }
    }
}

async function handleStorageCommand() {
    try {
        await sendTelegramMessage('📦 Fetching storage information...');
        
        const { data: files, error } = await supabase.storage
            .from('candidate-photos')
            .list();

        if (error) throw error;

        if (!files || files.length === 0) {
            await sendTelegramMessage('📦 <b>Storage Files</b>\n\nNo files in storage.');
            return;
        }

        let message = `📦 <b>Storage Files</b>\n\nTotal Files: ${files.length}\n\n`;
        files.slice(0, 10).forEach((file, index) => {
            const size = file.metadata?.size || file.size || 0;
            const sizeKB = (size / 1024).toFixed(2);
            message += `${index + 1}. ${file.name} (${sizeKB} KB)\n`;
        });

        if (files.length > 10) {
            message += `\n... and ${files.length - 10} more files`;
        }

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleUploadFileCommand(args) {
    await sendTelegramMessage('📤 File upload via Telegram is not supported yet. Please use the admin panel to upload files.');
}

async function handleDeleteFileCommand(args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage('❌ Usage: /delete_file filename.jpg');
        return;
    }

    try {
        const filename = args.trim();
        const { error } = await supabase.storage
            .from('candidate-photos')
            .remove([filename]);

        if (error) throw error;

        await sendTelegramMessage(`✅ File "${filename}" deleted successfully.`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleListStudentsCommand() {
    try {
        await sendTelegramMessage('📋 Fetching students list...');
        
        const { data: students, error } = await supabase
            .from('students')
            .select('*')
            .order('matric_no', { ascending: true });

        if (error) throw error;

        if (!students || students.length === 0) {
            await sendTelegramMessage('📋 No students found.');
            return;
        }

        let csvContent = 'matric_no,name,department,sex\n';
        students.forEach(student => {
            csvContent += `${student.matric_no},${student.name},${student.department},${student.sex}\n`;
        });

        await sendTelegramMessage(`📋 <b>Students List</b>\n\nTotal Students: ${students.length}\n\nCSV Data (first 20):\n<code>${csvContent.split('\n').slice(0, 21).join('\n')}</code>`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleUploadCSVCommand() {
    await sendTelegramMessage('📤 <b>Upload CSV</b>\n\nTo upload students:\n1. Prepare CSV with columns: matric_no, name, department, sex\n2. Use the admin panel Database tab\n3. Click "Import Students" button\n\nTelegram file upload coming soon!');
}

async function handleStorageUsageCommand() {
    try {
        await sendTelegramMessage('📊 Calculating storage usage...');
        
        const { data: files, error } = await supabase.storage
            .from('candidate-photos')
            .list();

        if (error) throw error;

        const totalStorageLimit = 1024 * 1024 * 1024;
        let totalUsedBytes = 0;
        
        if (files && files.length > 0) {
            totalUsedBytes = files.reduce((sum, file) => sum + (file.metadata?.size || file.size || 0), 0);
        }
        
        const usedStorageMB = (totalUsedBytes / (1024 * 1024)).toFixed(2);
        const totalStorageMB = (totalStorageLimit / (1024 * 1024)).toFixed(0);
        const usagePercentage = ((totalUsedBytes / totalStorageLimit) * 100).toFixed(2);

        const message = `
📊 <b>Storage Usage</b>

Used: ${usedStorageMB} MB
Total: ${totalStorageMB} MB
Percentage: ${usagePercentage}%
Files: ${files ? files.length : 0}

Storage Status: ${usagePercentage < 50 ? '🟢 Good' : usagePercentage < 80 ? '🟡 Warning' : '🔴 Critical'}
        `.trim();

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleAIPredictionCommand() {
    try {
        await sendTelegramMessage('🤖 Analyzing election data...');
        
        const { data: candidates } = await supabase.from('candidates').select('*');
        const { data: votes } = await supabase.from('votes').select('*');

        if (!candidates || !votes) {
            await sendTelegramMessage('❌ Not enough data for prediction.');
            return;
        }

        const votesByCandidate = {};
        votes.forEach(vote => {
            votesByCandidate[vote.candidate_id] = (votesByCandidate[vote.candidate_id] || 0) + 1;
        });

        const predictions = candidates.map(candidate => ({
            name: candidate.name,
            position: candidate.position,
            votes: votesByCandidate[candidate.id] || 0
        })).sort((a, b) => b.votes - a.votes);

        let message = '🤖 <b>AI Prediction</b>\n\n';
        const byPosition = {};
        predictions.forEach(p => {
            if (!byPosition[p.position]) byPosition[p.position] = [];
            byPosition[p.position].push(p);
        });

        Object.keys(byPosition).forEach(position => {
            const leader = byPosition[position][0];
            const probability = byPosition[position].length > 1 ? 
                Math.round((leader.votes / votes.length) * 100) : 100;
            message += `<b>${position}</b>\nPredicted Winner: ${leader.name}\nConfidence: ${probability}%\n\n`;
        });

        await sendTelegramMessage(message);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleNotifyMessageCommand(args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage('❌ Usage: /notify_message Your message here');
        return;
    }

    try {
        const message = args.trim();
        const { error } = await supabase
            .from('election_settings')
            .upsert({ 
                setting_key: 'notification_message', 
                setting_value: message 
            }, { 
                onConflict: 'setting_key' 
            });

        if (error) throw error;

        await sendTelegramMessage(`✅ Notification message set:\n\n"${message}"`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleTimezoneCommand(args) {
    if (!args || args.trim().length === 0) {
        const timezones = [
            'UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London',
            'Europe/Paris', 'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Dubai',
            'Africa/Lagos', 'Africa/Cairo', 'Australia/Sydney'
        ];
        await sendTelegramMessage(`🌍 <b>Available Timezones</b>\n\n${timezones.join('\n')}\n\nUsage: /timezone UTC`);
        return;
    }

    try {
        const timezone = args.trim();
        const { error } = await supabase
            .from('election_settings')
            .upsert({ 
                setting_key: 'timezone', 
                setting_value: timezone 
            }, { 
                onConflict: 'setting_key' 
            });

        if (error) throw error;

        await sendTelegramMessage(`✅ Timezone set to: ${timezone}`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

async function handleScheduleVotingCommand(type, args) {
    if (!args || args.trim().length === 0) {
        await sendTelegramMessage(`❌ Usage: /schedule_voting_${type} 2024-12-31 14:00\nFormat: YYYY-MM-DD HH:MM`);
        return;
    }

    try {
        const dateTime = args.trim();
        const settingKey = type === 'start' ? 'voting_start_time' : 'voting_end_time';
        
        const { error } = await supabase
            .from('election_settings')
            .upsert({ 
                setting_key: settingKey, 
                setting_value: dateTime 
            }, { 
                onConflict: 'setting_key' 
            });

        if (error) throw error;

        await sendTelegramMessage(`✅ Voting ${type} time scheduled: ${dateTime}`);
    } catch (error) {
        await sendTelegramMessage(`❌ Error: ${error.message}`);
    }
}

if (typeof window !== 'undefined') {
    window.telegramDualBot = {
        sendMessage: sendTelegramMessage,
        notifyVoteCast,
        startPollingA: () => startTelegramPolling('A', 60000),
        startPollingB: () => startTelegramPolling('B', 60000),
        stopPollingA: () => stopTelegramPolling('A'),
        stopPollingB: () => stopTelegramPolling('B'),
        getBotStatus: () => ({ botA: BOT_A_ACTIVE, botB: BOT_B_ACTIVE })
    };
}
