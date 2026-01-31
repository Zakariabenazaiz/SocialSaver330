import { useState } from 'react';
import { FaTimes, FaDownload, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import './DownloadModal.css';

function DownloadModal({ platform, onClose }) {
    const [url, setUrl] = useState('');
    const [downloadStatus, setDownloadStatus] = useState('idle'); // idle, loading, success, error
    const [downloadUrl, setDownloadUrl] = useState(null);
    const [downloadFilename, setDownloadFilename] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const handleDownload = async () => {
        if (!url.trim()) {
            setDownloadStatus('error');
            setErrorMessage('Please enter a valid URL');
            setTimeout(() => {
                setDownloadStatus('idle');
                setErrorMessage('');
            }, 2000);
            return;
        }

        setDownloadStatus('loading');
        setErrorMessage('');
        setDownloadUrl(null);

        // Create a controller to handle timeouts
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

            console.log('Attempting download from:', apiUrl);

            const response = await fetch(`${apiUrl}/api/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: url.trim(),
                    platform: platform.id,
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server returned error (${response.status})`);
            }

            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'video.mp4';
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            const blob = await response.blob();
            const objectUrl = window.URL.createObjectURL(blob);

            setDownloadUrl(objectUrl);
            setDownloadFilename(filename);
            setDownloadStatus('success');

            // Attempt automatic download
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Keep the success state for a bit
            setTimeout(() => {
                // We keep the downloadUrl active so the user can click the manual link if auto fails
            }, 5000);

        } catch (error) {
            clearTimeout(timeoutId);
            console.error('Download error:', error);

            let userFriendlyError = error.message;

            if (error.name === 'AbortError') {
                userFriendlyError = 'Request timed out. The server took too long to respond.';
            } else if (error.message.includes('Failed to fetch')) {
                const isLocalhost = (import.meta.env.VITE_API_URL || 'http://localhost:3001').includes('localhost');
                if (isLocalhost) {
                    userFriendlyError = 'Network error: Backend is set to "localhost", which cannot be reached from your mobile phone. Please configure the correct API URL.';
                } else {
                    userFriendlyError = 'Cannot connect to server. Please check your internet or server status.';
                }
            }

            setDownloadStatus('error');
            setErrorMessage(userFriendlyError);

            setTimeout(() => {
                if (downloadStatus === 'error') {
                    setDownloadStatus('idle');
                    setErrorMessage('');
                }
            }, 7000);
        }
    };

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget && downloadStatus !== 'loading') {
            onClose();
        }
    };

    const getButtonContent = () => {
        switch (downloadStatus) {
            case 'loading':
                return (
                    <>
                        <span className="spinner"></span>
                        Processing...
                    </>
                );
            case 'success':
                return (
                    <>
                        <FaCheckCircle />
                        Ready!
                    </>
                );
            case 'error':
                return (
                    <>
                        <FaExclamationCircle />
                        {errorMessage.length > 25 ? 'Error occurred' : errorMessage}
                    </>
                );
            default:
                return (
                    <>
                        <FaDownload />
                        Download Video
                    </>
                );
        }
    };

    return (
        <div className="modal-backdrop" onClick={handleBackdropClick}>
            <div
                className="modal-container"
                style={{
                    '--platform-color': platform.color,
                    '--platform-gradient': platform.gradient,
                }}
            >

                {/* Close Button */}
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    <FaTimes />
                </button>

                {/* Platform Icon */}
                <div className="modal-icon">
                    {<platform.icon />}
                </div>

                {/* Title */}
                <h2 className="modal-title">
                    Download from <span className="platform-highlight">{platform.name}</span>
                </h2>

                {/* Description */}
                <p className="modal-description">
                    Paste the {platform.name} video link below and click download
                </p>

                {/* Input Field */}
                <input
                    type="text"
                    className="modal-input"
                    placeholder={`Paste ${platform.name} video URL here...`}
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleDownload()}
                    disabled={downloadStatus === 'loading'}
                />

                {/* Download Button */}
                <button
                    className={`modal-download-btn ${downloadStatus}`}
                    onClick={handleDownload}
                    disabled={downloadStatus === 'loading'}
                >
                    {getButtonContent()}
                </button>

                {/* Manual Download Link - Important for mobile compatibility */}
                {downloadStatus === 'success' && downloadUrl && (
                    <div className="manual-download-container">
                        <p>Download didn't start?</p>
                        <a
                            href={downloadUrl}
                            download={downloadFilename}
                            className="manual-download-link"
                            onClick={() => {
                                // Auto close after manual tap
                                setTimeout(() => {
                                    setDownloadStatus('idle');
                                    setUrl('');
                                    onClose();
                                }, 3000);
                            }}
                        >
                            Tap here to save video
                        </a>
                    </div>
                )}


                {/* Decorative Elements */}
                <div className="modal-glow"></div>
            </div>
        </div>
    );
}

export default DownloadModal;
