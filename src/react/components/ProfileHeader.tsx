import React from "react";
import type { GitFolioStats } from "../../types";
import { LocationIcon, LinkIcon } from "../icons";

interface ProfileHeaderProps {
  stats: GitFolioStats;
  compact: boolean;
}

export function ProfileHeader({ stats, compact }: ProfileHeaderProps) {
  return (
    <div className="gf-header">
      <div className="gf-avatar-wrap">
        <div className="gf-avatar-ring" aria-hidden="true" />
        <img
          src={stats.avatarUrl}
          alt={stats.name}
          className={compact ? "gf-avatar gf-avatar--compact" : "gf-avatar"}
          loading="lazy"
          width={compact ? 52 : 72}
          height={compact ? 52 : 72}
        />
      </div>

      <div className="gf-identity">
        <p className="gf-name">{stats.name}</p>
        <p className="gf-login">
          <a
            href={`https://github.com/${stats.login}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            @{stats.login}
          </a>
        </p>

        {!compact && stats.bio && (
          <p className="gf-bio">{stats.bio}</p>
        )}

        {!compact && (stats.location || stats.websiteUrl) && (
          <div className="gf-meta">
            {stats.location && (
              <span className="gf-meta-item">
                <LocationIcon />
                {stats.location}
              </span>
            )}
            {stats.websiteUrl && (
              <span className="gf-meta-item">
                <LinkIcon />
                <a
                  href={stats.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {stats.websiteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </a>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
