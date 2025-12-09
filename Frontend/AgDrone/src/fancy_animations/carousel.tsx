import * as React from 'react';
import { useEffect, useLayoutEffect, useState, useRef } from 'react';
// NOTE (Fix by Jongmin):
// TypeScript in this project couldn't resolve the `motion/react` entry,
// even though the `motion` package is installed. Importing directly from
// the root `motion` entry point fixes the "Cannot find module" error.
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
// TODO: replace with the API call pictures
import cropPicture from '../assets/cropPicture1.jpg';


import './css/carousel.css';

export interface CarouselItem {
  title: string;
  description: string;
  id: number;
  icon?: React.ReactNode;
}

export interface CarouselProps {
  items?: CarouselItem[];
  baseWidth?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  loop?: boolean;
  round?: boolean;
}

const DEFAULT_ITEMS: CarouselItem[] = [
  {
    title: 'Image 1',
    description: 'Longitude/latitude here',
    id: 1,
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 2',
    description: 'Longitude/latitude here',
    id: 2,
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 3',
    description: 'Longitude/latitude here',
    id: 3,
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 4',
    description: 'Longitude/latitude here',
    id: 4,
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
      title: 'Image 5',
      description: 'Longitude/latitude here',
      id: 5,
      icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  }
];

const DRAG_BUFFER = 0;
const VELOCITY_THRESHOLD = 500;
const GAP = 160;
const SPRING_OPTIONS = { type: 'spring', stiffness: 300, damping: 30 };

export default function Carousel({
  items = DEFAULT_ITEMS,
  baseWidth = 400,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = false,
  loop = false,
  round = false
}: CarouselProps): React.JSX.Element {
  // match CSS padding on .carousel-container (16px)
  const containerPadding = 16;
  const itemWidth = baseWidth - containerPadding * 2;
  const trackItemOffset = itemWidth + GAP;

  const carouselItems = loop ? [...items, items[0]] : items;
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const x = useMotionValue(0);
  const trackWidth = carouselItems.length * trackItemOffset - GAP;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [preciseX, setPreciseX] = useState<number>(-(currentIndex * trackItemOffset));
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pauseOnHover && containerRef.current) {
      const container = containerRef.current;
      const handleMouseEnter = () => setIsHovered(true);
      const handleMouseLeave = () => setIsHovered(false);
      container.addEventListener('mouseenter', handleMouseEnter);
      container.addEventListener('mouseleave', handleMouseLeave);
      return () => {
        container.removeEventListener('mouseenter', handleMouseEnter);
        container.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, [pauseOnHover]);

  // use layout effect to measure DOM and compute the precise x translation so the active item's center aligns with the container's inner center. Runs before paint.
  useLayoutEffect(() => {
    const activeEl = itemRefs.current[currentIndex];
    if (activeEl && containerRef.current) {
      const offsetLeft = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
  // use known container padding as the track's inset inside the container
  // item center is computed relative to the container's inner box
  const trackInset = containerPadding; // matches `.carousel-container` padding
  const itemCenterFromContainer = trackInset + offsetLeft + width / 2;
      const containerCenter = containerRef.current.clientWidth / 2;
      const target = containerCenter - itemCenterFromContainer;
      setPreciseX(target);
    } else {
      setPreciseX(-(currentIndex * trackItemOffset));
    }
  }, [currentIndex, trackItemOffset, itemWidth]);

  // compute a small correction (precise - baseline) and animate it in a wrapper
  const [correction, setCorrection] = useState<number>(0);
  useLayoutEffect(() => {
    const baseline = -(currentIndex * trackItemOffset);
    setCorrection(preciseX - baseline);
  }, [preciseX, currentIndex, trackItemOffset]);

  useEffect(() => {
    if (autoplay && (!pauseOnHover || !isHovered)) {
      const timer = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev === items.length - 1 && loop) {
            return prev + 1;
          }
          if (prev === carouselItems.length - 1) {
            return loop ? 0 : prev;
          }
          return prev + 1;
        });
      }, autoplayDelay);
      return () => clearInterval(timer);
    }
  }, [autoplay, autoplayDelay, isHovered, loop, items.length, carouselItems.length, pauseOnHover]);

  const effectiveTransition = isResetting ? { duration: 0 } : SPRING_OPTIONS;

  const handleAnimationComplete = () => {
    if (loop && currentIndex === carouselItems.length - 1) {
      setIsResetting(true);
      x.set(0);
      setCurrentIndex(0);
      setTimeout(() => setIsResetting(false), 50);
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset < -DRAG_BUFFER || velocity < -VELOCITY_THRESHOLD) {
      if (loop && currentIndex === items.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setCurrentIndex(prev => Math.min(prev + 1, carouselItems.length - 1));
      }
    } else if (offset > DRAG_BUFFER || velocity > VELOCITY_THRESHOLD) {
      if (loop && currentIndex === 0) {
        setCurrentIndex(items.length - 1);
      } else {
        setCurrentIndex(prev => Math.max(prev - 1, 0));
      }
    }
  };

  const dragProps = loop
    ? {}
    : {
        dragConstraints: {
          left: -trackItemOffset * (carouselItems.length - 1),
          right: 0
        }
      };

  // Button handlers to navigate slides
  const goNext = () => {
    setCurrentIndex(prev => {
      if (prev >= carouselItems.length - 1) {
        return loop ? 0 : prev;
      }
      return prev + 1;
    });
  };

  const goPrev = () => {
    setCurrentIndex(prev => {
      if (prev <= 0) {
        return loop ? carouselItems.length - 1 : 0;
      }
      return prev - 1;
    });
  };

  return (
    <div
      ref={containerRef}
      className={`carousel-container ${round ? 'round' : ''}`}
      style={{
        width: `${baseWidth}px`,
        ...(round && { height: `${baseWidth}px`, borderRadius: '50%' })
      }}
    >
      <motion.div
        // outer wrapper animates the small correction delta. slight offset otherwise
        animate={{ x: correction }}
        transition={effectiveTransition as any}
        style={{ width: '100%' }}
      >
        <motion.div
          ref={trackRef as any}
          className="carousel-track"
          drag="x"
          {...dragProps}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => { 
            setIsDragging(false); 
            handleDragEnd(event as any, info); }} // Keep 'as any' if the function is still complaining, or remove 'as any' if it accepts the typed arguments now.
          style={{
            width: `${trackWidth}px`,
            gap: `${GAP}px`,
            perspective: 1000,
            // restore original perspective origin based on index so translation feels the same
            perspectiveOrigin: `${currentIndex * trackItemOffset + itemWidth / 2}px 50%`,
            x
          }}
          animate={{ x: -(currentIndex * trackItemOffset) }}
          transition={effectiveTransition as any}
          onAnimationComplete={handleAnimationComplete}
        >
        
        {carouselItems.map((item, index) => {
          const range = [-(index + 1) * trackItemOffset, -index * trackItemOffset, -(index - 1) * trackItemOffset];
          const outputRange = [90, 0, -90];
          const rawRotateY = useTransform(x, range, outputRange, { clamp: false });
          const rotateY = isDragging ? rawRotateY : (0 as any);
          return (
            <motion.div
              key={index}
              // NOTE (Fix by Jongmin):
              // React callback refs must return void, but this expression-style arrow
              // implicitly returned `el`, causing TS2322 ("ref callback must return void").
              // Converted to a block arrow function so nothing is returned.
              ref={(el: HTMLDivElement | null) => {(itemRefs.current[index] = el)}} //<-- fix TS2322
              className={`carousel-item ${round ? 'round' : ''}`}
              style={{
                width: itemWidth,
                height: round ? itemWidth : '100%',
                rotateY: rotateY,
                ...(round && { borderRadius: '50%' }),
                justifyContent: 'center',
                textAlign: 'center',
                zIndex: index === currentIndex ? 5 : 1,
              }}
              transition={effectiveTransition as any}
            >
              <div className={`carousel-item-header ${round ? 'round' : ''}`}>
                <span
                  className="carousel-icon-container"
                  onClick={() => setZoomedIndex(index)}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: 'zoom-in' }}
                >
                  {item.icon}
                </span>
              </div>
              <div className="carousel-item-content">
                <div className="carousel-item-title">{item.title}</div>
                <p className="carousel-item-description">{item.description}</p>
              </div>
            </motion.div>
          );
        })}
        </motion.div>
      </motion.div>
  {/* Prev / Next buttons */}
      <button
        type="button"
        aria-label="Previous"
        className="carousel-button prev"
        onClick={goPrev}
      >
        &lt;
      </button>
      <button
        type="button"
        aria-label="Next"
        className="carousel-button next"
        onClick={goNext}
      >
        &gt;
      </button>
      <div className={`carousel-indicators-container ${round ? 'round' : ''}`}>
        <div className="carousel-indicators">
          {items.map((_, index) => (
            <motion.div
              key={index}
              className={`carousel-indicator ${currentIndex % items.length === index ? 'active' : 'inactive'}`}
              animate={{
                scale: currentIndex % items.length === index ? 1.2 : 1
              }}
              onClick={() => setCurrentIndex(index)}
              transition={{ duration: 0.15 }}
            />
          ))}
        </div>
      </div>

      {/* Zoom overlay (renders the clicked image at large size) */}
      {zoomedIndex !== null && (() => {
        const icon = carouselItems[zoomedIndex].icon;
        const src = React.isValidElement(icon) && (icon.props as any).src ? (icon.props as any).src : undefined;
        return (
          <div
            className="carousel-zoom-overlay"
            role="dialog"
            aria-modal="true"
            onClick={() => setZoomedIndex(null)}
          >
            <div className="carousel-zoom-inner" onClick={(e) => e.stopPropagation()}>
              {src ? (
                <img src={src} className="carousel-zoomed-image" alt={carouselItems[zoomedIndex].title} />
              ) : React.isValidElement(icon) ? (
              // NOTE (Fix by Jongmin):
              // TS inferred `unknown` for the element's props, so passing `className` caused
              // TS2769 ("property does not exist on type Partial<unknown>"). Casting the icon
              // to React.ReactElement<any> allows adding className during cloning.
                React.cloneElement(icon as React.ReactElement<any>, { className: 'carousel-zoomed-image' }) //<-- fix TS2769
              ) : (
                icon
              )}
              <button className="carousel-zoom-close" onClick={() => setZoomedIndex(null)} aria-label="Close">×</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
