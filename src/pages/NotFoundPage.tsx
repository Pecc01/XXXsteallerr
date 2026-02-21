import React from 'react';
import { Link } from "react-router-dom";
import { Home, MessageCircle, ArrowRight, AlertCircle } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-4 relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-black to-blue-900/20 animate-gradient-shift" />
      
      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-800/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {/* Status badge */}
        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8 group hover:bg-white/10 transition-all duration-300">
          <AlertCircle className="w-4 h-4 text-red-400 mr-2" />
          <span className="text-gray-300 font-medium">Page Not Found</span>
        </div>
        
        {/* Main error heading */}
        <h1 className="text-8xl font-bold mb-6 tracking-tighter">
          <span className="bg-gradient-to-r from-blue-400 to-blue-600 text-transparent bg-clip-text">404</span>
        </h1>
        
        <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-white to-gray-300 text-transparent bg-clip-text">
          Oops! Lost in Space
        </h2>

        <p className="text-gray-400 text-lg mb-12 leading-relaxed">
          The page you're looking for seems to have vanished into the digital void. 
          Let's get you back on track!
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-8 py-4 bg-gradient-to-r from-blue-700 to-blue-800 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center space-x-2 group hover:scale-105 shadow-lg shadow-blue-500/20"
          >
            <Home className="w-5 h-5" />
            <span>Return Home</span>
          </Link>
          
          <Link
            to="https://discord.gg/vygang"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-white/5 transition-all duration-300 flex items-center justify-center space-x-2 group hover:scale-105"
          >
            <MessageCircle className="w-5 h-5 text-blue-400" />
            <span>Contact Support</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Decorative elements */}
        <div className="mt-16 text-gray-600 flex items-center justify-center space-x-4">
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
          <span className="text-sm">XXX STEALLER</span>
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-gray-600 to-transparent" />
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
