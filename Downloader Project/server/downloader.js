const ytdl = require('@distube/ytdl-core');
const axios = require('axios');

/**
 * Helper to retry an async function
 * @param {Function} fn - The async function to retry
 * @param {number} retries - Number of retries
 * @param {number} delay - Delay between retries in ms
 */
async function withRetry(fn, retries = 3, delay = 2000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            const isNetworkError = error.code === 'ENOTFOUND' ||
                error.code === 'ETIMEDOUT' ||
                error.code === 'ECONNRESET' ||
                error.message.includes('network') ||
                error.message.includes('timeout');

            if (i === retries - 1 || !isNetworkError) throw error;

            console.log(`⚠️ Network error (${error.code || error.message}). Retrying in ${delay}ms... (${i + 1}/${retries})`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2; // Exponential backoff
        }
    }
}

/**
 * Extracts YouTube video stream and metadata
 * @param {string} url - YouTube video URL
 * @param {string} quality - 'highest' or 'lowest' (for Telegram weight limits)
 * @returns {Promise<{stream: stream.Readable, filename: string}>}
 */
async function getYouTubeStream(url, quality = 'highest') {
    if (!ytdl.validateURL(url)) {
        throw new Error('Invalid YouTube URL');
    }

    const info = await withRetry(() => ytdl.getInfo(url));
    const title = info.videoDetails.title.replace(/[^\w\s-]/g, '').trim();
    const filename = `${title}.mp4`;

    const stream = ytdl(url, {
        quality: quality === 'lowest' ? 'lowestvideo' : 'highest',
        filter: 'videoandaudio'
    });

    return { stream, filename };
}

/**
 * Extracts TikTok video stream and metadata
 * @param {string} url - TikTok video URL
 * @returns {Promise<{stream: stream.Readable, filename: string}>}
 */
async function getTikTokStream(url) {
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;

    const response = await withRetry(() => axios.get(apiUrl, { timeout: 10000 }));

    if (response.data.code !== 0 || !response.data.data) {
        throw new Error('Failed to fetch TikTok video. The link may be invalid or private.');
    }

    const videoUrl = response.data.data.play;
    const title = response.data.data.title || 'tiktok_video';
    const filename = `${title.replace(/[^\w\s-]/g, '').trim()}.mp4`;

    const videoResponse = await withRetry(() => axios.get(videoUrl, {
        responseType: 'stream',
        timeout: 20000
    }));

    return { stream: videoResponse.data, filename };
}

module.exports = {
    getYouTubeStream,
    getTikTokStream
};

