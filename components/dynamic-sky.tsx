"use client"

import { useState, useEffect, useMemo } from "react"

type TimeOfDay = "night" | "dawn" | "morning" | "day" | "afternoon" | "sunset" | "dusk"

interface Star {
  id: number
  left: string
  top: string
  size: number
  delay: string
  duration: string
}

export function DynamicSky() {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("night")
  const [mounted, setMounted] = useState(false)

  // Generate stars only once on mount (client-side)
  const stars = useMemo(() => {
    if (typeof window === "undefined") return []
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 60}%`,
      size: Math.random() * 2 + 1,
      delay: `${Math.random() * 3}s`,
      duration: `${2 + Math.random() * 2}s`,
    }))
  }, [])

  useEffect(() => {
    setMounted(true)
    
    const updateTimeOfDay = () => {
      const hour = new Date().getHours()
      
      if (hour >= 5 && hour < 7) {
        setTimeOfDay("dawn")
      } else if (hour >= 7 && hour < 10) {
        setTimeOfDay("morning")
      } else if (hour >= 10 && hour < 16) {
        setTimeOfDay("day")
      } else if (hour >= 16 && hour < 18) {
        setTimeOfDay("afternoon")
      } else if (hour >= 18 && hour < 20) {
        setTimeOfDay("sunset")
      } else if (hour >= 20 && hour < 22) {
        setTimeOfDay("dusk")
      } else {
        setTimeOfDay("night")
      }
    }

    updateTimeOfDay()
    // Update every minute
    const interval = setInterval(updateTimeOfDay, 60000)
    return () => clearInterval(interval)
  }, [])

  // Sky gradients for each time of day
  const skyGradients: Record<TimeOfDay, string> = {
    night: "linear-gradient(180deg, #0a0a15 0%, #151530 30%, #1a1a35 60%, #252545 100%)",
    dawn: "linear-gradient(180deg, #1a1a35 0%, #3d2a4d 25%, #6b4460 50%, #c97b6b 80%, #e8a87c 100%)",
    morning: "linear-gradient(180deg, #4a6fa5 0%, #7ba3c9 30%, #a8c8e8 60%, #d4e4f7 100%)",
    day: "linear-gradient(180deg, #4a90c9 0%, #6aabe0 30%, #87ceeb 60%, #b0d8f0 100%)",
    afternoon: "linear-gradient(180deg, #5a8cb8 0%, #7aa5c9 30%, #c9a86c 70%, #e8c87c 100%)",
    sunset: "linear-gradient(180deg, #2d1b4e 0%, #6b3a5d 25%, #c9546d 50%, #e88a5d 75%, #f4c46c 100%)",
    dusk: "linear-gradient(180deg, #1a1a35 0%, #3d2a4d 30%, #5c3d5c 50%, #7a4a6a 70%, #4a3050 100%)",
  }

  // Overlay colors to tint the image
  const overlayColors: Record<TimeOfDay, string> = {
    night: "rgba(10, 10, 30, 0.6)",
    dawn: "rgba(200, 150, 120, 0.3)",
    morning: "rgba(135, 180, 220, 0.2)",
    day: "rgba(135, 206, 235, 0.15)",
    afternoon: "rgba(200, 170, 100, 0.25)",
    sunset: "rgba(230, 120, 80, 0.35)",
    dusk: "rgba(80, 50, 90, 0.4)",
  }

  const showStars = timeOfDay === "night" || timeOfDay === "dawn" || timeOfDay === "dusk"

  if (!mounted) {
    return null
  }

  return (
    <>
      {/* Sky gradient overlay */}
      <div 
        className="absolute inset-0 pointer-events-none transition-all duration-[3000ms] ease-in-out"
        style={{ 
          background: skyGradients[timeOfDay],
          opacity: 0.7,
          mixBlendMode: "overlay"
        }}
      />
      
      {/* Color tint overlay */}
      <div 
        className="absolute inset-0 pointer-events-none transition-all duration-[3000ms] ease-in-out"
        style={{ 
          backgroundColor: overlayColors[timeOfDay],
        }}
      />

      {/* Stars for night/dawn/dusk */}
      {showStars && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {stars.map((star) => (
            <div
              key={star.id}
              className="absolute rounded-full bg-white animate-[twinkle_var(--duration)_ease-in-out_infinite_var(--delay)]"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                "--delay": star.delay,
                "--duration": star.duration,
                opacity: timeOfDay === "night" ? 0.9 : 0.4,
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* Moon for night */}
      {timeOfDay === "night" && (
        <div 
          className="absolute w-12 h-12 md:w-16 md:h-16 rounded-full pointer-events-none"
          style={{
            top: "10%",
            right: "15%",
            background: "radial-gradient(circle at 30% 30%, #f5f5dc 0%, #d4d4aa 50%, #b8b88a 100%)",
            boxShadow: "0 0 30px 10px rgba(245, 245, 220, 0.3), 0 0 60px 20px rgba(245, 245, 220, 0.1)",
          }}
        />
      )}

      {/* Sun glow for day/afternoon */}
      {(timeOfDay === "day" || timeOfDay === "afternoon" || timeOfDay === "morning") && (
        <div 
          className="absolute w-20 h-20 md:w-28 md:h-28 rounded-full pointer-events-none opacity-60"
          style={{
            top: "5%",
            right: timeOfDay === "morning" ? "70%" : timeOfDay === "afternoon" ? "20%" : "40%",
            background: "radial-gradient(circle, rgba(255,220,100,0.8) 0%, rgba(255,180,50,0.3) 50%, transparent 70%)",
            filter: "blur(10px)",
          }}
        />
      )}

      {/* Sunset/dawn glow on horizon */}
      {(timeOfDay === "sunset" || timeOfDay === "dawn") && (
        <div 
          className="absolute bottom-0 left-0 right-0 h-1/3 pointer-events-none"
          style={{
            background: timeOfDay === "sunset" 
              ? "linear-gradient(0deg, rgba(255,100,50,0.5) 0%, rgba(255,150,80,0.2) 50%, transparent 100%)"
              : "linear-gradient(0deg, rgba(255,180,120,0.4) 0%, rgba(255,150,100,0.2) 50%, transparent 100%)",
          }}
        />
      )}
    </>
  )
}
