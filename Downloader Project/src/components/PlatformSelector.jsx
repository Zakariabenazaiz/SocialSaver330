import { FaTiktok, FaYoutube } from 'react-icons/fa';
import './PlatformSelector.css';

const platforms = [
    {
        id: 'tiktok',
        name: 'TikTok',
        icon: FaTiktok,
        color: '#00f2ea',
        gradient: 'linear-gradient(135deg, #00f2ea 0%, #ff0050 100%)',
    },
    {
        id: 'youtube',
        name: 'YouTube',
        icon: FaYoutube,
        color: '#ff0000',
        gradient: 'linear-gradient(135deg, #ff0000 0%, #c90000 100%)',
    },
];

function PlatformSelector({ onSelectPlatform }) {
    return (
        <div className="platform-selector">
            <h2 className="section-title">Choose Your Platform</h2>
            <div className="platforms-grid">
                {platforms.map((platform, index) => {
                    const IconComponent = platform.icon;
                    return (
                        <button
                            key={platform.id}
                            className="platform-card"
                            onClick={() => onSelectPlatform(platform)}
                            style={{
                                '--platform-color': platform.color,
                                '--platform-gradient': platform.gradient,
                                animationDelay: `${index * 0.1}s`,
                            }}
                        >
                            <div className="platform-icon">
                                <IconComponent />
                            </div>
                            <h3 className="platform-name">{platform.name}</h3>
                            <div className="platform-glow"></div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default PlatformSelector;
