import React from "react";
import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  totalStars?: number;
  size?: number;
  className?: string;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  disabled?: boolean;
}

const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  totalStars = 5,
  size = 16,
  className = "",
  interactive = false,
  onRatingChange,
  disabled = false,
}) => {
  if (interactive) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        {[...Array(totalStars)].map((_, i) => (
          <button
            key={i}
            onClick={() => onRatingChange && onRatingChange(i + 1)}
            disabled={disabled}
            className="focus:outline-none"
          >
            <Star
              size={size}
              className={`hover:text-yellow-500 ${disabled ? "opacity-50" : ""} ${
                i < rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      {[...Array(totalStars)].map((_, i) => (
        <Star
          key={i}
          size={size}
          className={
            i < rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
          }
        />
      ))}
    </div>
  );
};

export default RatingStars;
