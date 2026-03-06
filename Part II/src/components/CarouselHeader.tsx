import React from 'react';

type CarouselHeaderProps = {
  title: string;
  onPrev: () => void;
  onNext: () => void;
};

export const CarouselHeader: React.FC<CarouselHeaderProps> = ({
  title,
  onPrev,
  onNext,
}) => (
  <div className="carousel-header">
    <h2>{title}</h2>
    <div className="carousel-header-buttons">
      <button
        type="button"
        className="carousel-arrow carousel-arrow-left"
        onClick={onPrev}
        aria-label="Previous video"
      >
        {"⮜"}
      </button>
      <button
        type="button"
        className="carousel-arrow carousel-arrow-right"
        onClick={onNext}
        aria-label="Next video"
      >
        {"⮞"}
      </button>
    </div>
  </div>
);
