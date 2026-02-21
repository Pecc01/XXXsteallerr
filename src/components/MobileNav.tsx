import React from 'react';
import { Menu, X, ChevronRight } from 'lucide-react';

interface MobileNavProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MobileNav({ isOpen, onToggle }: MobileNavProps) {
  return (
    <>
      <button
        onClick={onToggle}
        className="md:hidden text-white p-2 hover:bg-white/5 rounded-lg transition-all duration-300 active:scale-95"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-40 md:hidden">
          <div className="flex flex-col items-center justify-center h-full space-y-8 text-lg">
            <a
              href="#features"
              onClick={onToggle}
              className="text-white hover:text-white/80 transition-all duration-300 flex items-center space-x-2 group"
            >
              <span>Features</span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#advantages"
              onClick={onToggle}
              className="text-white hover:text-white/80 transition-all duration-300 flex items-center space-x-2 group"
            >
              <span>Advantages</span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#pricing"
              onClick={onToggle}
              className="text-white hover:text-white/80 transition-all duration-300 flex items-center space-x-2 group"
            >
              <span>Pricing</span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="https://discord.gg/vygang"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onToggle}
              className="text-white/90 hover:text-white bg-white/5 px-6 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 group hover:bg-white/10"
            >
              <span>Join Discord</span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}