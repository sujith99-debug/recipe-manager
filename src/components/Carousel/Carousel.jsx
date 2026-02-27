/**
 * Carousel Component
 * 
 * Auto-rotating carousel for displaying featured items (recipes, products)
 * Features:
 * - Auto-advance slides at specified interval
 * - Manual navigation via indicator dots
 * - Keyboard accessible with proper ARIA labels
 * - Responsive design
 * - Touch-friendly indicator buttons
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Array<Object>} [props.items=[]] - Array of items to display
 * @param {string} props.items[].id - Item unique identifier
 * @param {string} props.items[].coverImage - Image URL for slide background
 * @param {string} props.items[].title - Item title displayed on slide
 * @param {string} props.items[].subtitle - Subtitle text
 * @param {string} props.items[].prep - Preparation time
 * @param {string} props.items[].cook - Cooking time
 * @param {number} [props.interval=4500] - Auto-advance interval in milliseconds
 * @returns {JSX.Element|null} Carousel component or null if no items
 * 
 * @example
 * const items = [
 *   { id: 1, title: 'Pasta', subtitle: 'Italian Classic', coverImage: 'url', prep: '10m', cook: '20m' }
 * ];
 * <Carousel items={items} interval={5000} />
 */
import React, { useEffect, useRef, useState } from 'react';
import '../../styles/Carousel.css';

export default function Carousel({ items = [], interval = 4500 }) {
  // Current active slide index
  const [index, setIndex] = useState(0);
  // Reference to auto-advance timer for cleanup
  const timer = useRef(null);

  /**
   * Set up auto-advance timer
   * Cycles through slides at specified interval
   * Cleanup on unmount or props change
   */
  useEffect(() => {
    if (!items.length) return;
    timer.current = setInterval(() => setIndex(i => (i + 1) % items.length), interval);
    return () => clearInterval(timer.current);
  }, [items, interval]);

  // Don't render if no items provided
  if (!items.length) return null;

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label="Featured recipes">
      {/* Slide container with auto-advance and manual selection */}
      {items.map((it, i) => (
        <div key={it.id} className={`carousel-slide ${i === index ? 'active' : ''}`} aria-hidden={i !== index}>
          <img className="carousel-image" src={it.coverImage || ''} alt={it.title} />
          <div className="carousel-content">
            <div className="carousel-title">{it.title}</div>
            <div className="carousel-sub">{it.subtitle}</div>
            <div className="carousel-meta">Prep {it.prep ?? ''} • Cook {it.cook ?? ''}</div>
          </div>
        </div>
      ))}
      {/* Indicator buttons for manual slide navigation */}
      <div className="carousel-indicators" role="tablist" aria-label="Slides">
        {items.map((_, i) => (
          <button 
            key={i} 
            className={`indicator ${i === index ? 'active' : ''}`} 
            onClick={() => setIndex(i)} 
            aria-label={`Go to slide ${i + 1}`}
            aria-selected={i === index}
          />
        ))}
      </div>
      {/* Caption showing current slide info */}
      <div className="carousel-caption">Featured • {items[index].title}</div>
    </div>
  );
}
