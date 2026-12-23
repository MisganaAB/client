import { useState, useEffect } from 'react';

export function useWindowWidth() {
  // Initialize state with undefined so server-side rendering (SSR) works
  const [windowWidth, setWindowWidth] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth;
    }
    return 0; // Fallback for Server-Side Rendering (like Next.js)
  });

  useEffect(() => {
    // Only run on the client side
    if (typeof window === 'undefined') return;

    const handleResize = () => setWindowWidth(window.innerWidth);
    
    // Listen for window resize events
    window.addEventListener('resize', handleResize);
    
    // Clean up event listener when component unmounts to prevent memory leaks
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowWidth;
}
