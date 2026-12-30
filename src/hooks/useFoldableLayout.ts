import { useEffect, useState } from 'react';

export type WindowSizeClass = 'compact' | 'medium' | 'expanded';
export type FoldPosture = 'flat' | 'book' | 'tabletop';

export interface FoldableState {
  sizeClass: WindowSizeClass;
  posture: FoldPosture;
  width: number;
  height: number;
  isHardwareDualPane: boolean;
}

/**
 * Detects Material 3 Window Size Classes + Android Foldable Viewport Segments
 * (Samsung Galaxy Z Fold / Ultra cover screen, unfolded inner display, and Flex/Tabletop posture).
 */
export function useFoldableLayout(): FoldableState {
  const compute = (): FoldableState => {
    if (typeof window === 'undefined') {
      return { sizeClass: 'expanded', posture: 'flat', width: 1280, height: 800, isHardwareDualPane: false };
    }
    const width = window.innerWidth;
    const height = window.innerHeight;

    let sizeClass: WindowSizeClass = 'compact';
    if (width >= 1024) {
      sizeClass = 'expanded';
    } else if (width >= 640) {
      sizeClass = 'medium';
    }

    const horizDual = window.matchMedia('(horizontal-viewport-segments: 2)').matches;
    const vertDual = window.matchMedia('(vertical-viewport-segments: 2)').matches;

    let posture: FoldPosture = 'flat';
    if (vertDual) {
      posture = 'tabletop';
    } else if (horizDual) {
      posture = 'book';
    }

    return {
      sizeClass,
      posture,
      width,
      height,
      isHardwareDualPane: horizDual || vertDual,
    };
  };

  const [state, setState] = useState<FoldableState>(compute);

  useEffect(() => {
    const update = () => setState(compute());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);

    const mqHoriz = window.matchMedia('(horizontal-viewport-segments: 2)');
    const mqVert = window.matchMedia('(vertical-viewport-segments: 2)');
    mqHoriz.addEventListener?.('change', update);
    mqVert.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mqHoriz.removeEventListener?.('change', update);
      mqVert.removeEventListener?.('change', update);
    };
  }, []);

  return state;
}
