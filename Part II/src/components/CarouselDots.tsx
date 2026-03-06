import React from 'react';

type CarouselDotsProps = {
  count: number;
  activeIndex: number;
};

export const CarouselDots: React.FC<CarouselDotsProps> = ({
  count,
  activeIndex,
}) => (
  <div className="carousel-dots" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <span
        key={index}
        className={`carousel-dot${index === activeIndex ? ' carousel-dot-active' : ''}`}
      />
    ))}
  </div>
);
