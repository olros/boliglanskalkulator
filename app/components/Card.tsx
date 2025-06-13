import React from "react";
import { twMerge } from "tailwind-merge";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div className={twMerge("border border-cyan-700 rounded-2xl p-6", className)}>
      {children}
    </div>
  );
} 