import React, { useEffect, useLayoutEffect, useState, useRef } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'motion/react';
// TODO: replace with the API call pictures
import cropPicture from '../assets/cropPicture1.jpg';


import './css/carousel.css';

// Carousel item is the picture to display along with title and description
export interface CarouselItem {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

// Carousel Props is the actual carousel component
export interface CarouselProps {
  items?: CarouselItem[];
  baseWidth?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  loop?: boolean;
  round?: boolean;
}

// Temporary placeholder items to demonstrate carousel functionality
const DEFAULT_ITEMS: CarouselItem[] = [
  {
    title: 'Image 1',
    description: 'Longitude/latitude here',
    //image source
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 2',
    description: 'Longitude/latitude here',
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 3',
    description: 'Longitude/latitude here',
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
    title: 'Image 4',
    description: 'Longitude/latitude here',
    icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  },
  {
      title: 'Image 5',
      description: 'Longitude/latitude here',
      icon: <img src={cropPicture} className='crop' alt="Crop" draggable={false} onDragStart={(e) => e.preventDefault()} />
  }
];

//how far the user has to drag before it counts as a swipe
const DRAG_BUFFER = 0;

//velocity threshold for swipe
const VELOCITY_THRESHOLD = 500;

//gap between items in the carousel
const GAP = 160;

//animation for carousel movement
const SPRING_OPTIONS = { type: 'spring', stiffness: 300, damping: 30 };

export default function Carousel({
  //itemset to display, currently placeholder images
  items = DEFAULT_ITEMS,

  //base width of the carousel
  baseWidth = 400,

  //autoplay settings
  autoplay = false,

  //delay between autoplay transitions, if enabled
  autoplayDelay = 3000,

  //whether to pause autoplay on hover
  pauseOnHover = false,

  //whether to loop the carousel (last item -> first item)
  loop = false,

  //whether to make the carousel and items circular
  round = false
}: CarouselProps): React.JSX.Element {
  // match CSS padding on .carousel-container (16px)
  const containerPadding = 16;

  // width of each item in the carousel (makes it fill the space of the container when centered)
  const itemWidth = baseWidth - containerPadding * 2;

  // total offset per item in the track, including gap (space between each picture is how much space it takes to display, plus the gap for transition)
  const trackItemOffset = itemWidth + GAP;

  // if looping, duplicate first item at end for smooth transition
  const carouselItems = loop ? [...items, items[0]] : items;

  // current index of the carousel, initialized to 0 (first item)
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // motion value for x translation of the track
  const x = useMotionValue(0);

  // total width of the track (number of items * offset per item - final gap)
  const trackWidth = carouselItems.length * trackItemOffset - GAP;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  // precise x translation to center active item
  const [preciseX, setPreciseX] = useState<number>(-(currentIndex * trackItemOffset));
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    //adds hover listeners to pause autoplay if enabled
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

  // use layout effect to measure DOM and compute the precise x translation so the active item's center aligns with the container's inner center.
  useLayoutEffect(() => {
    const activeEl = itemRefs.current[currentIndex];
    if (activeEl && containerRef.current) {
      const offsetLeft = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;

  // use known container padding as the track's inset inside the container
  // item center is computed relative to the container's inner box
  // matches `.carousel-container` padding
  const trackInset = containerPadding;

  // gets the center of the active item (image) relative to the container
  // container padding + item offset + half the item's width
  const itemCenterFromContainer = trackInset + offsetLeft + width / 2;
      //container's center is half its width
      const containerCenter = containerRef.current.clientWidth / 2;

      //center point we want is the container center minus the item's center from the container
      const target = containerCenter - itemCenterFromContainer;

      //reset our x position to this precise value
      setPreciseX(target);
    } else {
      //fallback to basic calculation if no ref found
      setPreciseX(-(currentIndex * trackItemOffset));
    }
  }, [currentIndex, trackItemOffset, itemWidth]);

  // compute a small correction (precise - baseline) and animate it in a wrapper
  const [correction, setCorrection] = useState<number>(0);
  useLayoutEffect(() => {
    // baseline is the simple calculation without precise centering
    // current index * offset per item
    const baseline = -(currentIndex * trackItemOffset);

    // difference between precise centering and baseline
    setCorrection(preciseX - baseline);
  }, [preciseX, currentIndex, trackItemOffset]);

  useEffect(() => {
    //if autoplay and we don't pause on hover (or we're not hovered), set interval to advance slides
    if (autoplay && (!pauseOnHover || !isHovered)) {
      const timer = setInterval(() => {
        setCurrentIndex(prev => {
          //if looping and loop to duplicatelast slide, go to first slide
          if (prev === carouselItems.length - 1 && loop) {
            return prev + 1;
          }

          //otherwise advance normally, respecting bounds if not looping
          if (prev === carouselItems.length - 1) {
            return loop ? 0 : prev;
          }

          // otherwise just advance
          return prev + 1;
        });
      }, autoplayDelay);
      return () => clearInterval(timer);
    }
  }, [autoplay, autoplayDelay, isHovered, loop, items.length, carouselItems.length, pauseOnHover]);

  // effective transition settings, disable animation during reset to avoid flicker
  const effectiveTransition = isResetting ? { duration: 0 } : SPRING_OPTIONS;

  const handleAnimationComplete = () => {
    //if looping and we just animated to the duplicate last slide, reset to first slide instantly
    if (loop && currentIndex === carouselItems.length - 1) {
      setIsResetting(true);
      x.set(0);
      setCurrentIndex(0);
      setTimeout(() => setIsResetting(false), 50);
    }
  };

  // Handle drag end to determine if we should change slides
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    // if offset or velocity exceed thresholds (going forwards), change slides
    if (offset < -DRAG_BUFFER || velocity < -VELOCITY_THRESHOLD) {
      //if looping and at last slide, go to first slide
      if (loop && currentIndex === carouselItems.length - 1) {
        setCurrentIndex(currentIndex + 1);

      //otherwise advance normally, respecting bounds if not looping
      } else {
        setCurrentIndex(prev => Math.min(prev + 1, carouselItems.length - 1));
      }

    // if offset or velocity exceed thresholds (going backwards), change slides
    } else if (offset > DRAG_BUFFER || velocity > VELOCITY_THRESHOLD) {
      //if looping and at first slide, go to last slide
      if (loop && currentIndex === 0) {
        setCurrentIndex(carouselItems.length - 1);

      //otherwise go back normally, respecting bounds if not looping
      } else {
        setCurrentIndex(prev => Math.max(prev - 1, 0));
      }
    }
  };

  const dragProps = loop
    ? {}
    : {
      // if not looping, set drag constraints to prevent over-dragging
        dragConstraints: {
          left: -trackItemOffset * (carouselItems.length - 1),
          right: 0
        }
      };

  // Button handlers to navigate slides
  const goNext = () => {
    setCurrentIndex(prev => {
      //if at last slide, either loop to 0 or stay
      if (prev >= carouselItems.length - 1) {
        return loop ? 0 : prev;
      }
      return prev + 1;
    });
  };

  const goPrev = () => {
    //if at first slide, either loop to last or stay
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
          onDragEnd={(event, info) => { setIsDragging(false); handleDragEnd(event as any, info); }}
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
        
        {/* Renders each carousel item */}
        {carouselItems.map((item, index) => {
          // Input range for X position of each item relative to the track
          const range = [-(index + 1) * trackItemOffset, -index * trackItemOffset, -(index - 1) * trackItemOffset];

          // Y rotation output range for 3D effect
          const outputRange = [90, 0, -90];

          // Map X motion value to Y rotation based on position
          const rawRotateY = useTransform(x, range, outputRange, { clamp: false });

          // Use rawRotateY only when dragging for interactive effect
          const rotateY = isDragging ? rawRotateY : (0 as any);
          return (
            <motion.div
              key={index}
              ref={(el: HTMLDivElement | null) => (itemRefs.current[index] = el)}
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

                  // Click to zoom in on the image
                  onClick={() => setZoomedIndex(index)}
                  role="button"
                  tabIndex={0}

                  // Change cursor to indicate zoomable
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
                React.cloneElement(icon as React.ReactElement, { className: 'carousel-zoomed-image' })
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
