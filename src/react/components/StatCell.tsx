import React from "react";
import { formatNumber } from "../../utils";

interface StatCellProps {
  value: number | string | null;
  label: string;
  accent?: boolean;
}

export function StatCell({ value, label, accent = false }: StatCellProps) {
  const display =
    value === null ? "—"
    : typeof value === "number" ? formatNumber(value)
    : value;

  return (
    <div className={accent ? "gf-stat gf-stat--accent" : "gf-stat"}>
      <div className="gf-stat-value">{display}</div>
      <div className="gf-stat-label">{label}</div>
    </div>
  );
}
