import React, { useState, useRef } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function PullToRefresh({ onRefresh, children, className = "", disabled = false }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const startYRef = useRef(0);
  const isTrackingRef = useRef(false);
  const threshold = 65; // distance in px to trigger refresh
  const maxPull = 110;  // maximum visual pull distance

  const handleStart = (clientY: number) => {
    if (disabled || isRefreshing) return;
    const container = containerRef.current;
    if (!container) return;
    
    // Only allow pull-to-refresh if we are at the top of the scroll
    if (container.scrollTop === 0) {
      startYRef.current = clientY;
      isTrackingRef.current = true;
    }
  };

  const handleMove = (clientY: number, e: { preventDefault: () => void }) => {
    if (!isTrackingRef.current || isRefreshing || disabled) return;
    
    const deltaY = clientY - startYRef.current;
    if (deltaY > 0) {
      // Prevent standard browser bouncing/overscroll where possible
      e.preventDefault();
      
      // Apply pull resistance
      const newDistance = Math.min(maxPull, Math.pow(deltaY, 0.82) * 1.5);
      setPullDistance(newDistance);
      setIsPulling(true);
    } else {
      setPullDistance(0);
      setIsPulling(false);
    }
  };

  const handleEnd = async () => {
    if (!isTrackingRef.current || disabled) return;
    isTrackingRef.current = false;
    setIsPulling(false);

    if (pullDistance >= threshold) {
      setIsRefreshing(true);
      setPullDistance(50); // stay active at loader height
      
      try {
        await onRefresh();
      } catch (err) {
        console.error("Refresh error:", err);
      } finally {
        // smooth reset
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 500); 
      }
    } else {
      setPullDistance(0);
    }
  };

  // Touch event listeners
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    handleStart(e.touches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isTrackingRef.current) return;
    handleMove(e.touches[0].clientY, e);
  };

  const onTouchEnd = () => {
    handleEnd();
  };

  // Pointer event listeners (for mouse testing in desktop iframe)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Left click only
    handleStart(e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTrackingRef.current) return;
    handleMove(e.clientY, e);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTrackingRef.current) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    handleEnd();
  };

  return (
    <div 
      ref={containerRef}
      className={`relative overflow-y-auto custom-scrollbar flex-1 flex flex-col ${className}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{ touchAction: 'pan-y' }}
    >
      {/* PTR Indicator Layer */}
      <div 
        className="absolute left-0 right-0 z-50 flex justify-center pointer-events-none transition-all duration-75 select-none"
        style={{ 
          top: `0px`,
          height: `${pullDistance}px`,
          opacity: pullDistance > 10 ? 1 : 0,
          transform: `translateY(${Math.max(0, pullDistance - 40)}px)`
        }}
      >
        <div className="bg-white dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 shadow-md size-9 rounded-full flex items-center justify-center text-pink-500">
          {isRefreshing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <RefreshCw 
              className="w-4 h-4 transition-transform duration-75" 
              style={{ 
                transform: `rotate(${Math.min(360, pullDistance * 4.5)}deg)` 
              }} 
            />
          )}
        </div>
      </div>

      {/* Content wrapper with matching offset if pulling */}
      <div 
        className="flex-1 flex flex-col h-full"
        style={{
          transform: pullDistance > 0 ? `translateY(${pullDistance * 0.4}px)` : 'none',
          transition: isPulling ? 'none' : 'transform 250ms cubic-bezier(0.19, 1, 0.22, 1)'
        }}
      >
        {children}
      </div>
    </div>
  );
}
