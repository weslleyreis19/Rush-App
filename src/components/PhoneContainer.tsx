import React, { useState, useEffect } from 'react';

interface PhoneContainerProps {
  children: React.ReactNode;
  title: string;
}

export default function PhoneContainer({ children, title }: PhoneContainerProps) {
  const [time, setTime] = useState('18:30');

  useEffect(() => {
    // Dynamically retrieve time for status bar
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setTime(`${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id={`phone-wrapper-${title.toLowerCase().replace(/\s+/g, '-')}`} className="w-full max-w-[375px] h-[650px] bg-slate-950 rounded-[50px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] border-4 border-slate-800/80 relative flex flex-col overflow-hidden select-none">
      
      {/* Device Ear Speaker / Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-6 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center">
        <div className="w-16 h-1 bg-slate-800 rounded-full mb-2"></div>
        <div className="w-2.5 h-2.5 bg-sky-950 border border-sky-900 rounded-full mb-2 ml-4"></div>
      </div>

      {/* Internal Screen Area */}
      <div className="w-full h-full bg-white dark:bg-zinc-950 rounded-[38px] overflow-hidden flex flex-col relative border border-zinc-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-100">
        
        {/* Device Status Bar */}
        <div className="h-10 px-6 pt-3 flex items-center justify-between text-xs font-semibold z-40 bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-md">
          <span className="text-[11px] font-mono tracking-tight text-zinc-700 dark:text-zinc-300 pl-1">{time}</span>
          <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
            {/* Cellular Network Signal Bars */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M2 22h20V2z" />
            </svg>
            {/* Wifi Icon */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 21l-12-12c5.523-5.523 14.477-5.523 20 0l-8 12z" />
            </svg>
            {/* Battery Indicator */}
            <div className="w-5.5 h-3 border border-current rounded-sm p-0.5 flex items-center">
              <div className="w-full h-full bg-current rounded-2xs"></div>
              <div className="w-0.5 h-1 bg-current rounded-r-xs -mr-1"></div>
            </div>
          </div>
        </div>

        {/* Dynamic Display Content Screen Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {children}
        </div>

        {/* Interactive Bottom Screen Indicator Bar */}
        <div className="h-5 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 z-40 border-t border-zinc-100 dark:border-zinc-900/60">
          <div className="w-28 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full"></div>
        </div>
        
      </div>
    </div>
  );
}
