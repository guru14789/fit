/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface FooterProps {
  isOnDressingScreen?: boolean;
}

const Footer: React.FC<FooterProps> = ({ isOnDressingScreen = false }) => {
  return (
    <footer className={`fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-md border-t border-gray-800/60 p-3 z-50 ${isOnDressingScreen ? 'hidden' : 'block'}`}>
      <div className="mx-auto flex items-center justify-center text-xs text-gray-400 max-w-7xl px-4">
        <p>
          Powered by <a href="https://ai.google.dev/" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-brand-accent transition-colors">Gemini</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;