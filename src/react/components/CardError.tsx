import React from "react";

interface CardErrorProps {
  message: string;
}

export function CardError({ message }: CardErrorProps) {
  return (
    <div className="gf-error">
      <div className="gf-error-code">error</div>
      <p className="gf-error-title">Couldn't load profile</p>
      <p className="gf-error-msg">{message}</p>
    </div>
  );
}
