import type { Route } from "./+types/home";
import { Link } from "react-router";
import AnimatedBars from "../components/AnimatedBars";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Mortgage calculator" },
    { name: "description", content: "Calculate your mortgage payments with our advanced calculator" },
  ];
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 animate-gradient-x" />
      
      {/* Animated bars */}
      <AnimatedBars />
      
      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <h1 className="text-6xl font-bold text-white mb-8 drop-shadow-lg">
          Mortgage Calculator
        </h1>
        
        <Link
          to="/advanced-mortgage-calculator"
          className="inline-block px-8 py-4 text-lg font-semibold text-white bg-white/20 
                     backdrop-blur-sm rounded-lg border border-white/30 
                     hover:bg-white/30 transition-all duration-300 
                     shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          Calculate Your Mortgage
        </Link>
      </div>
    </div>
  );
}
