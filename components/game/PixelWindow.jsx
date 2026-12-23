"use client";

// Frame dialog ala game RPG (jendela pixel)
export default function PixelWindow({ title, icon, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-window" role="dialog" aria-modal="true">
        <div className="pixel-window-head">
          <HeadIcon kind={icon} />
          <div className="pixel-window-title">{title}</div>
          <button
            className="pixel-window-close"
            onClick={onClose}
            aria-label="Tutup"
          >
            X
          </button>
        </div>
        <div className="pixel-window-body">{children}</div>
      </div>
    </div>
  );
}

function HeadIcon({ kind }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 16 16",
    shapeRendering: "crispEdges",
    "aria-hidden": true,
  };
  switch (kind) {
    case "heart":
      return (
        <svg {...common}>
          <path
            d="M4 2h3v1h2V2h3v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H7v-1H6v-1H5v-1H4V9H3V8H2V3h1V2h1z"
            fill="#ff7eb6"
          />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path
            d="M2 2h5v1h2V2h5v10H9v1H7v-1H2V2z"
            fill="#e8d9b0"
            stroke="#171c3a"
          />
          <path d="M7 3h2v10H7z" fill="#c9a24b" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <path d="M1 3h14v12H1z" fill="#fff" />
          <path d="M1 3h14v3H1z" fill="#d14d8b" />
          <path d="M3 1h2v3H3zM11 1h2v3h-2z" fill="#c98a1b" />
          <path d="M3 8h2v2H3zM7 8h2v2H7zM11 8h2v2h-2zM3 11h2v2H3z" fill="#3c4aa0" />
        </svg>
      );
    case "camera":
      return (
        <svg {...common}>
          <path d="M1 5h3l1-2h6l1 2h3v9H1z" fill="#5b6bb5" />
          <circle cx="8" cy="9" r="3" fill="#fff" />
          <circle cx="8" cy="9" r="1.6" fill="#171c3a" />
          <path d="M11 5.5h2v1.5h-2z" fill="#ffcc4d" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <path d="M1 5h14v10H1z" fill="#ff7eb6" />
          <path d="M7 5h2v10H7z" fill="#ffcc4d" />
          <path d="M1 8h14v2H1z" fill="#ffcc4d" />
          <path d="M7 5C5 2 2 3 4 5h3zm2 0c2-3 5-2 3 0H9z" fill="#d14d8b" />
        </svg>
      );
    case "envelope":
      return (
        <svg {...common}>
          <path d="M1 3h14v10H1z" fill="#fff" />
          <path d="M1 3l7 6 7-6" stroke="#3c4aa0" strokeWidth="1" fill="none" />
          <path d="M1 13l5-4M15 13l-5-4" stroke="#b9c3f5" strokeWidth="1" />
        </svg>
      );
    case "ring":
      return (
        <svg {...common}>
          <circle cx="6" cy="9" r="4" fill="none" stroke="#ffcc4d" strokeWidth="2" />
          <circle cx="11" cy="7" r="3.4" fill="none" stroke="#ffe9b0" strokeWidth="2" />
          <path d="M10 2h2l-1 2z" fill="#ff7eb6" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M8 1c3 0 5 2 5 5 0 4-5 9-5 9S3 10 3 6c0-3 2-5 5-5z" fill="#d14d8b" />
          <circle cx="8" cy="6" r="2" fill="#fff" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="7" fill="#fff" />
          <circle cx="8" cy="8" r="7" fill="none" stroke="#3c4aa0" strokeWidth="1" />
          <path d="M8 4v4l3 2" stroke="#d14d8b" strokeWidth="1.6" fill="none" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M7 1h2v14H7zM1 7h14v2H1z" fill="#ffcc4d" />
        </svg>
      );
  }
}

export { HeadIcon };
