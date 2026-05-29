import React from "react";

interface AvatarProps {
  name?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Avatar = ({ name = "Anonymous", size = "md", className = "" }: AvatarProps) => {
  const safeName = name || "Anonymous";
  const initials = safeName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Consistent visual themes
  const gradients = [
    "from-violet-500 to-fuchsia-500",
    "from-blue-500 to-cyan-500",
    "from-emerald-500 to-teal-500",
    "from-rose-500 to-orange-500",
    "from-pink-500 to-rose-500",
  ];

  let hash = 0;
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const gradientIndex = Math.abs(hash) % gradients.length;
  const selectedGradient = gradients[gradientIndex];

  const sizeStyles = {
    sm: "w-8 h-8 text-xs font-semibold",
    md: "w-10 h-10 text-sm font-semibold",
    lg: "w-14 h-14 text-lg font-bold",
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center bg-gradient-to-br ${selectedGradient} text-white shadow-md select-none shrink-0 ${sizeStyles[size]} ${className}`}
    >
      {initials}
    </div>
  );
};
