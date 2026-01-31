require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const downloader = require('./downloader');
const bot = require('./bot');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: '*', // Allow all origins for production flexibility
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Disposition']
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Ensure downloads directory exists
const downloadsDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir, { recursive: true });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// YouTube download handler
async function handleYouTube(url, res) {
    try {
        const { stream, filename } = await downloader.getYouTubeStream(url);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'video/mp4');
        stream.pipe(res);
    } catch (error) {
        console.error('YouTube error:', error);
        if (!res.headersSent) {
            res.status(400).json({ error: error.message });
        }
    }
}

// TikTok download handler
async function handleTikTok(url, res) {
    try {
        const { stream, filename } = await downloader.getTikTokStream(url);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'video/mp4');
        stream.pipe(res);
    } catch (error) {
        console.error('TikTok error:', error);
        if (!res.headersSent) {
            res.status(400).json({ error: error.message });
        }
    }
}



// Main download endpoint
app.post('/api/download', async (req, res) => {
    const { url, platform } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    console.log(`Download request - Platform: ${platform}, URL: ${url}`);

    try {
        // Determine platform from URL if not specified
        let detectedPlatform = platform?.toLowerCase();

        if (!detectedPlatform) {
            if (url.includes('youtube.com') || url.includes('youtu.be')) {
                detectedPlatform = 'youtube';
            } else if (url.includes('tiktok.com')) {
                detectedPlatform = 'tiktok';
            } else {
                return res.status(400).json({ error: 'Unsupported platform. Only YouTube and TikTok are supported.' });
            }
        }

        // Route to appropriate handler
        switch (detectedPlatform) {
            case 'youtube':
                await handleYouTube(url, res);
                break;
            case 'tiktok':
                await handleTikTok(url, res);
                break;
            default:
                res.status(400).json({ error: 'Unsupported platform. Only YouTube and TikTok are supported.' });
        }

    } catch (error) {
        console.error('Download error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'An error occurred while downloading the video' });
        }
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Video Downloader Backend running on http://localhost:${PORT}`);
    console.log(`📡 API Health: http://localhost:${PORT}/api/health`);
    console.log(`📥 Download endpoint: POST http://localhost:${PORT}/api/download`);
});
