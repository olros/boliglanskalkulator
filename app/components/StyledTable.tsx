import React from "react";

interface StyledTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
  className?: string;
}

export default function StyledTable({ children, className = "", ...props }: StyledTableProps) {
  return (
    <table
      className={`min-w-full border-separate border-spacing-0 rounded-3xl border border-cyan-700 shadow text-base bg-transparent overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </table>
  );
} 