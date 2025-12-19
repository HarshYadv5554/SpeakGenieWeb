import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface CarouselSlide {
  id: string;
  type: 'info' | 'feature';
  title: string;
  description?: string;
  // Gradient-based design
  gradient: string;
  // Icon configuration
  icon?: LucideIcon;
  iconEmoji?: string;
  iconSize?: 'sm' | 'md' | 'lg' | 'xl';
  // Visual effects
  pattern?: 'waves' | 'dots' | 'grid' | 'circles' | 'none';
  animated?: boolean;
  // Action
  action?: {
    label: string;
    screen: string;
  };
}

interface CarouselBannerProps {
  slides: CarouselSlide[];
  onNavigate?: (screen: string) => void;
  autoPlayInterval?: number;
}

const CarouselBanner: React.FC<CarouselBannerProps> = ({
  slides,
  onNavigate,
  autoPlayInterval = 5000
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-rotate carousel
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [isPaused, slides.length, autoPlayInterval]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsPaused(true);
    // Resume auto-play after 8 seconds
    setTimeout(() => setIsPaused(false), 8000);
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 8000);
  }, [slides.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 8000);
  }, [slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrevious, goToNext]);

  const currentSlide = slides[currentIndex];

  const handleSlideClick = () => {
    if (currentSlide.action && onNavigate) {
      onNavigate(currentSlide.action.screen);
    }
  };

  if (slides.length === 0) return null;

  const renderIcon = (slide: CarouselSlide) => {
    const iconSizeMap = {
      sm: { size: 32, text: 'text-4xl' },
      md: { size: 48, text: 'text-5xl' },
      lg: { size: 64, text: 'text-6xl' },
      xl: { size: 80, text: 'text-7xl' }
    };
    const size = slide.iconSize || 'lg';
    const config = iconSizeMap[size];

    if (slide.icon) {
      const IconComponent = slide.icon;
      return (
        <IconComponent
          className="text-white drop-shadow-lg"
          size={config.size}
        />
      );
    }
    if (slide.iconEmoji) {
      return <span className={`${config.text} drop-shadow-lg`}>{slide.iconEmoji}</span>;
    }
    return null;
  };

  const renderPattern = (pattern?: string) => {
    switch (pattern) {
      case 'waves':
        return (
          <div className="absolute inset-0 opacity-10 overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 1200 200" preserveAspectRatio="none">
              <path
                d="M0,100 Q300,50 600,100 T1200,100 L1200,200 L0,200 Z"
                fill="white"
                className="animate-pulse"
              />
              <path
                d="M0,120 Q300,70 600,120 T1200,120 L1200,200 L0,200 Z"
                fill="white"
                className="animate-pulse"
                style={{ animationDelay: '0.5s' }}
              />
            </svg>
          </div>
        );
      case 'dots':
        return (
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle, white 2px, transparent 2px)',
              backgroundSize: '32px 32px',
              backgroundPosition: '0 0, 16px 16px'
            }}
          />
        );
      case 'grid':
        return (
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }}
          />
        );
      case 'circles':
        return (
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-32 h-32 rounded-full border-2 border-white transform -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full border-2 border-white transform translate-x-1/2 translate-y-1/2" />
            <div className="absolute top-1/2 right-0 w-24 h-24 rounded-full border-2 border-white transform translate-x-1/2 -translate-y-1/2" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="relative rounded-[28px] overflow-hidden border border-white/30 shadow-lg group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Carousel banner"
    >
      <div className="relative h-36 sm:h-44 lg:h-52 overflow-hidden">
        {slides.map((slide, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              aria-hidden={!isActive}
            >
              <button
                onClick={handleSlideClick}
                className={`w-full h-full relative ${slide.action ? 'cursor-pointer hover:opacity-95 transition-opacity' : 'cursor-default'
                  }`}
                aria-label={slide.action ? `${slide.title} - ${slide.action.label}` : slide.title}
              >
                {/* Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`} />

                {/* Pattern Overlay */}
                {renderPattern(slide.pattern)}

                {/* Animated Background Circles */}
                {slide.animated && (
                  <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div
                      className="absolute -bottom-20 -left-20 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse"
                      style={{ animationDelay: '1s' }}
                    />
                    <div
                      className="absolute top-1/2 right-1/4 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-pulse"
                      style={{ animationDelay: '2s' }}
                    />
                  </div>
                )}

                {/* Content Container */}
                <div className="absolute inset-0 flex items-center px-4 sm:px-6 lg:px-8">
                  {/* Left: Icon */}
                  <div className="flex-shrink-0 mr-4 sm:mr-6 lg:mr-8">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30 shadow-xl">
                      {renderIcon(slide)}
                    </div>
                  </div>

                  {/* Right: Text Content */}
                  <div className="flex-1 text-white min-w-0">
                    <h3 className="text-base sm:text-lg lg:text-2xl font-bold mb-1 sm:mb-2 drop-shadow-lg line-clamp-2">
                      {slide.title}
                    </h3>
                    {slide.description && (
                      <p className="text-xs sm:text-sm lg:text-base opacity-90 drop-shadow-md mb-2 sm:mb-3 line-clamp-2">
                        {slide.description}
                      </p>
                    )}
                    {slide.action && (
                      <span className="inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 bg-white/20 backdrop-blur-sm rounded-full text-xs sm:text-sm font-semibold border border-white/30 hover:bg-white/30 transition-colors">
                        {slide.action.label} →
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      {slides.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {slides.length > 1 && (
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center space-x-1.5 sm:space-x-2"
          role="tablist"
          aria-label="Slide indicators"
        >
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full focus:outline-none focus:ring-2 focus:ring-white/50 ${index === currentIndex
                  ? 'w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white'
                  : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white/40 hover:bg-white/60'
                }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === currentIndex}
              role="tab"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(CarouselBanner);

