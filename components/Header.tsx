/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ShirtIcon, RotateCcwIcon } from './icons';

interface HeaderProps {
    onStartOver: () => void;
}

const Header: React.FC<HeaderProps> = ({ onStartOver }) => {
  return (
    <header className="w-full py-4 px-6 bg-black/80 backdrop-blur-md border-b border-gray-800 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-accent rounded-full flex items-center justify-center">
            <ShirtIcon className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-serif tracking-wider text-brand-dark font-bold">
            Virtual Try-On
          </h1>
      </div>
      <button 
          onClick={onStartOver}
          className="flex items-center justify-center text-center bg-gray-900 border border-gray-800 text-gray-300 font-semibold py-2 px-4 rounded-full transition-all duration-200 ease-in-out hover:bg-gray-700 hover:border-gray-600 active:scale-95 text-sm"
      >
          <RotateCcwIcon className="w-4 h-4 mr-2" />
          Start Over
      </button>
    </header>
  );
};

export default Header;