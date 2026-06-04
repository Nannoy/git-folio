import React from "react";

function Skel({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`gf-skel ${className}`.trim()} style={style} />;
}

interface CardSkeletonProps {
  variant: "compact" | "full";
}

export function CardSkeleton({ variant }: CardSkeletonProps) {
  const avatarSize = variant === "compact" ? 52 : 72;

  return (
    <div>
      <div className="gf-skel-header">
        <Skel className="gf-skel--circle" style={{ width: avatarSize, height: avatarSize }} />
        <div className="gf-skel-header-text">
          <Skel style={{ width: "50%", height: 20, marginBottom: 8 }} />
          <Skel style={{ width: "30%", height: 12, marginBottom: 6 }} />
          {variant === "full" && <Skel style={{ width: "85%", height: 12 }} />}
        </div>
      </div>

      <div className="gf-skel-grid">
        {[0, 1, 2, 3].map(i => <Skel key={i} style={{ height: 68 }} />)}
      </div>

      {variant === "full" && (
        <>
          <div className="gf-skel-grid">
            {[0, 1, 2, 3].map(i => <Skel key={i} style={{ height: 68 }} />)}
          </div>
          <Skel style={{ width: "100%", height: 6, marginBottom: 24 }} />
          <Skel style={{ width: "100%", height: 84 }} />
        </>
      )}
    </div>
  );
}
