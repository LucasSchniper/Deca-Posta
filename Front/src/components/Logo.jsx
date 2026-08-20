import cardiologyMark from "../assets/brand/cardiology-mark.png";
import decaWordmark from "../assets/brand/deca-wordmark.png";

function Logo({ size = 44, pulse = false, className = "" }) {
  return (
    <span className={`logo ${className}`}>
      <img
        src={cardiologyMark}
        alt=""
        aria-hidden="true"
        className={`logo__mark ${pulse ? "heart-pulse-icon" : ""}`}
        style={{ width: size, height: size }}
      />
      <img
        src={decaWordmark}
        alt="DECA"
        className="logo__word"
        style={{ height: Math.round(size * 0.54) }}
      />
    </span>
  );
}

export default Logo;
