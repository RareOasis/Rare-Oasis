"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ConfessionForm } from "@/components/confession-form"
import { AmbientAudio } from "@/components/ambient-audio"
import { DynamicSky } from "@/components/dynamic-sky"

export default function RareOasis() {
  const [showCursor, setShowCursor] = useState(true)
  const [terminalLines, setTerminalLines] = useState<string[]>([])
  const [isTyping, setIsTyping] = useState(true)

  const fullTerminalText = [
    "> you found it.",
    "> this place is not indexed.",
    "> leave something behind."
  ]

  // Typewriter effect for terminal text
  useEffect(() => {
    let lineIndex = 0
    let charIndex = 0
    const lines: string[] = ["", "", ""]
    
    const typeNextChar = () => {
      if (lineIndex < fullTerminalText.length) {
        if (charIndex < fullTerminalText[lineIndex].length) {
          lines[lineIndex] = fullTerminalText[lineIndex].substring(0, charIndex + 1)
          setTerminalLines([...lines])
          charIndex++
          setTimeout(typeNextChar, 50 + Math.random() * 50)
        } else {
          lineIndex++
          charIndex = 0
          setTimeout(typeNextChar, 500)
        }
      } else {
        setIsTyping(false)
      }
    }
    
    setTimeout(typeNextChar, 1000)
  }, [])

  // Cursor blink
  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor(prev => !prev)
    }, 530)
    return () => clearInterval(interval)
  }, [])

  // Four skeleton crops - each positioned to show a different skeleton from the image
  const skeletonCrops = [
    { rotation: -8, top: "8%", left: "5%", delay: "0s", objectPosition: "0% 100%" }, // Left skeleton
    { rotation: 10, top: "5%", right: "6%", delay: "0.5s", objectPosition: "33% 100%" }, // Second skeleton
    { rotation: -5, bottom: "12%", left: "4%", delay: "1s", objectPosition: "66% 100%" }, // Third skeleton
    { rotation: 12, bottom: "5%", right: "4%", delay: "1.5s", objectPosition: "100% 100%" }, // Right skeleton
  ]

  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-hidden page-flicker">
      {/* Noise overlay */}
      <div className="noise-overlay" />
      
      {/* Scanlines */}
      <div className="scanlines" />
      
      {/* Ambient audio player */}
      <AmbientAudio />
      
      {/* Content container */}
      <div className="relative z-10 flex flex-col items-center px-4 py-12 md:py-20 min-h-screen">
        
        {/* Title */}
        <h1 className="text-3xl md:text-5xl lg:text-6xl tracking-[0.4em] md:tracking-[0.5em] font-light text-primary glitch-text flicker mb-12 md:mb-16 text-center">
          RARE OASIS
        </h1>

        {/* Terminal block */}
        <div className="w-full max-w-lg mb-12 md:mb-16">
          <div className="bg-card/50 border border-border p-4 md:p-6 font-mono text-sm md:text-base">
            {terminalLines.map((line, index) => (
              <div key={index} className="text-muted-foreground leading-relaxed">
                {line}
                {isTyping && index === terminalLines.filter(l => l.length > 0).length - 1 && (
                  <span className={`inline-block w-2 h-4 bg-primary ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'}`} />
                )}
              </div>
            ))}
            {!isTyping && (
              <span className={`inline-block w-2 h-4 bg-primary ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'}`} />
            )}
          </div>
        </div>

        {/* Image section */}
        <div className="relative w-full max-w-4xl mb-12 md:mb-16">
          {/* Four scattered skeleton squares */}
          {skeletonCrops.map((crop, index) => (
            <div
              key={index}
              className="absolute w-24 h-24 md:w-32 md:h-32 lg:w-36 lg:h-36 opacity-70 hover:opacity-100 transition-opacity duration-500 float-photo hidden sm:block"
              style={{
                top: crop.top,
                bottom: crop.bottom,
                left: crop.left,
                right: crop.right,
                "--rotation": `${crop.rotation}deg`,
                animationDelay: crop.delay,
                transform: `rotate(${crop.rotation}deg)`,
              } as React.CSSProperties}
            >
              <div className="relative w-full h-full border border-border/50 shadow-lg shadow-accent/10 overflow-hidden">
                <Image
                  src="/images/skeletons-campfire.png"
                  alt={`Skeleton ${index + 1}`}
                  fill
                  className="object-cover grayscale-[20%] contrast-110 scale-[2.5]"
                  style={{ objectPosition: crop.objectPosition }}
                />
              </div>
            </div>
          ))}

          {/* Main center image */}
          <div className="relative w-full aspect-video max-w-2xl mx-auto border-2 border-border shadow-2xl shadow-accent/20">
            <Image
              src="/images/skeletons-campfire.png"
              alt="N64 low-poly skeletons dancing around a campfire at night with RARE OASIS sign"
              fill
              className="object-cover"
              priority
            />
            {/* VHS distortion overlay on image */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/30 pointer-events-none" />
          </div>
        </div>

        {/* Confession form */}
        <ConfessionForm />

        {/* Footer hint */}
        <p className="mt-16 text-xs text-muted-foreground/40 tracking-wider">
          {"// lost in the static"}
        </p>
      </div>
    </main>
  )
}
