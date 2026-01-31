const TelegramBot = require('node-telegram-bot-api');
const downloader = require('./downloader');

// Bot Token from environment variable
const token = process.env.TELEGRAM_TOKEN || '8595669603:AAHRq7c2uRhtgfZCQX5h83QL5iPKAkKa4jg';

// Create a bot that uses 'polling' to fetch new updates
const bot = new TelegramBot(token, { polling: true });

// Log polling errors
bot.on('polling_error', (error) => {
    console.error('Telegram Bot Polling Error:', error.message);
});

console.log('🤖 Telegram Bot is starting...');

// Handle /start command
bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "Welcome to Social Media Downloader Bot! 📥\n\nSend me a **TikTok** or **YouTube** link, and I will send you the video back directly.\n\nUsage: Just paste the link and wait a few seconds! 🚀\n\nWebsite: https://socialsaverweb.netlify.app/", { parse_mode: 'Markdown' });
});

// Listen for any kind of message
bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (!text || text.startsWith('/')) return;

    // Detect platform
    let platform = null;
    if (text.includes('youtube.com') || text.includes('youtu.be')) {
        platform = 'youtube';
    } else if (text.includes('tiktok.com')) {
        platform = 'tiktok';
    }

    if (!platform) {
        return; // Ignore messages that aren't links
    }

    const loadingMsg = await bot.sendMessage(chatId, "⏳ Processing your request... Please wait.");

    try {
        let result;
        if (platform === 'youtube') {
            result = await downloader.getYouTubeStream(text, 'highest');
        } else {
            result = await downloader.getTikTokStream(text);
        }

        let { stream, filename } = result;

        try {
            // Send the video
            await bot.sendVideo(chatId, stream, {
                caption: `✅ Successfully downloaded: ${filename}`,
                filename: filename
            });

            // Delete loading message on success
            bot.deleteMessage(chatId, loadingMsg.message_id);

        } catch (uploadError) {
            // ETELEGRAM: 413 Request Entity Too Large
            if (uploadError.message.includes('413') && platform === 'youtube') {
                console.log('Video too large, retrying with lower quality...');
                bot.editMessageText("⚖️ Video is quite large! Compressing... Please wait.", {
                    chat_id: chatId,
                    message_id: loadingMsg.message_id
                });

                // Retry with lowest quality
                const retryResult = await downloader.getYouTubeStream(text, 'lowest');
                await bot.sendVideo(chatId, retryResult.stream, {
                    caption: `✅ Downloaded (Mobile Optimized): ${retryResult.filename}`,
                    filename: retryResult.filename
                });

                bot.deleteMessage(chatId, loadingMsg.message_id);
            } else {
                throw uploadError; // Rethrow if not fixable by quality change
            }
        }

    } catch (error) {
        console.error(`Bot Error (${platform}):`, error.message);

        let userMessage = `❌ Error: ${error.message || 'Failed to download video.'}`;

        if (error.message.includes('413')) {
            userMessage = "⚠️ **Video is too large!** (Limit: 50MB)\n\nTelegram bots cannot send files larger than 50MB. Please use our website version for long videos as it has no limits: \n\n🚀 `https://socialsaverweb.netlify.app/`";
        }

        bot.editMessageText(userMessage, {
            chat_id: chatId,
            message_id: loadingMsg.message_id,
            parse_mode: 'Markdown'
        });
    }
});

module.exports = bot;
