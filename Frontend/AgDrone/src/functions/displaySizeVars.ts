// Sets CSS variables on :root reflecting the display / viewport size.
// Variables written:
// --display-inner-width, --display-inner-height  (viewport innerWidth/innerHeight, with px unit)
// --screen-width, --screen-height                (screen.width/height, in px)
// --device-pixel-ratio                           (numeric, no unit)

import { useEffect, useState } from "react";

function useWindowSize() {
  const [windowSize, setWindowSize] = useState<{ width: number | undefined; height: number | undefined }>({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    // Function to update window size
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    // Add event listener for window resize
    window.addEventListener('resize', handleResize);

    // Call handler immediately to set initial window size
    handleResize();

    // Cleanup function to remove event listener
    return () => window.removeEventListener('resize', handleResize);
  }, []); // Empty dependency array ensures effect runs only once on mount

  return windowSize;
}

function setDisplayVars() {
  const root = document.documentElement;

  if (!root) return;

  const update = () => {
    const innerW = window.innerWidth || document.documentElement.clientWidth || 0;
    const innerH = window.innerHeight || document.documentElement.clientHeight || 0;
    const screenW = (window.screen && window.screen.width) || innerW;
    const screenH = (window.screen && window.screen.height) || innerH;
    const dpr = window.devicePixelRatio || 1;

    root.style.setProperty('--display-inner-width', `${innerW}px`);
    root.style.setProperty('--display-inner-height', `${innerH}px`);
    root.style.setProperty('--screen-width', `${screenW}px`);
    root.style.setProperty('--screen-height', `${screenH}px`);
    // numeric DPR (no unit) - useful in calc() / media queries via var()
    root.style.setProperty('--device-pixel-ratio', `${dpr}`);

    // numeric fallbacks (no unit) if you need pure numbers
    root.style.setProperty('--display-inner-width-num', `${innerW}`);
    root.style.setProperty('--display-inner-height-num', `${innerH}`);
  };

  // run once
  update();

  // update on resize/orientationchange
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('orientationchange', update);
}

// Execute immediately when this module is imported
setDisplayVars();

export default useWindowSize;
