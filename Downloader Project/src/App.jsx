import { useState } from 'react';
import PlatformSelector from './components/PlatformSelector';
import DownloadModal from './components/DownloadModal';
import { FaPaperPlane } from 'react-icons/fa';
import './App.css';

function App() {
  const [selectedPlatform, setSelectedPlatform] = useState(null);

  const handlePlatformSelect = (platform) => {
    setSelectedPlatform(platform);
  };

  const handleCloseModal = () => {
    setSelectedPlatform(null);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="container">
          <h1 className="logo">
            <span className="gradient-text">SocialSaver</span>
          </h1>
          <p className="tagline">Download videos from your favorite platforms</p>
          <a
            href="https://t.me/Social_DownloaderrBot"
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-btn"
          >
            <FaPaperPlane />
            Use On Phone
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          <PlatformSelector onSelectPlatform={handlePlatformSelect} />
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>
            &copy; 2026 SocialSaver. Made with ❤️ by{' '}
            <a
              href="https://web.facebook.com/zakaria.benazaiz.35"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              Zakaria Ben Azaiz
            </a>
          </p>
        </div>
      </footer>

      {/* Modal */}
      {selectedPlatform && (
        <DownloadModal
          platform={selectedPlatform}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default App;
