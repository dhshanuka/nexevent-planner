import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "purple" | "pink" | "none";
  children: React.ReactNode;
}

export const Card = ({ glow = "none", children, className = "", ...props }: CardProps) => {
  const glowStyles = {
    purple: "glow-purple border-brand-primary/25",
    pink: "glow-pink border-brand-secondary/25",
    none: "",
  };

  return (
    <div
      className={`glass-effect glass-effect-hover rounded-2xl p-6 transition-all duration-300 ${glowStyles[glow]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
