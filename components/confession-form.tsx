"use client"

import { useState, useEffect } from "react"
import { useForm, ValidationError } from "@formspree/react"

export function ConfessionForm() {
  const [state, handleSubmit] = useForm("xkgrkbgn")
  const [birdsFlying, setBirdsFlying] = useState(false)

  // When submitting starts, trigger birds to fly
  useEffect(() => {
    if (state.submitting) {
      setBirdsFlying(true)
    }
  }, [state.submitting])

  if (state.succeeded) {
    return (
      <div className="w-full max-w-xl text-center">
        <p className="text-primary text-lg mb-2">[ transmission received ]</p>
        <p className="text-muted-foreground text-sm">
          your confession has been absorbed into the void
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-4">
      <div className="relative">
        <textarea
          id="confession"
          name="confession"
          rows={4}
          placeholder="> bury a thought beneath the sand..."
          className="w-full bg-input border border-border text-foreground placeholder-muted-foreground p-4 resize-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all duration-300"
        />
        <ValidationError
          prefix="Confession"
          field="confession"
          errors={state.errors}
          className="text-destructive text-sm mt-1"
        />
      </div>
      <div className="flex items-center justify-center gap-2 overflow-visible">
        {/* Left bird - flies to the LEFT (opposite of where it's looking) */}
        <div 
          className={`relative w-10 h-10 transition-all ${
            birdsFlying 
              ? "animate-[fly-left_1.5s_ease-in-out_forwards]" 
              : "animate-[peck-left_0.8s_ease-in-out_infinite]"
          }`}
        >
          <svg viewBox="0 0 40 40" className="w-full h-full">
            {/* Body */}
            <ellipse cx="18" cy="22" rx="10" ry="8" fill="#a0a0a0" />
            {/* Wing */}
            <ellipse cx="16" cy="20" rx="6" ry="4" fill="#808080" className="origin-center animate-[wing-flap_0.2s_ease-in-out_infinite]" />
            {/* Head */}
            <circle cx="28" cy="18" r="6" fill="#a0a0a0" />
            {/* Eye */}
            <circle cx="30" cy="17" r="1.5" fill="#050508" />
            {/* Beak */}
            <polygon points="34,18 40,20 34,22" fill="#ffaa00" />
            {/* Tail feathers */}
            <polygon points="8,20 2,16 4,22" fill="#707070" />
            <polygon points="8,22 1,22 4,26" fill="#606060" />
            {/* Legs */}
            <line x1="14" y1="28" x2="12" y2="34" stroke="#ffaa00" strokeWidth="1.5" />
            <line x1="20" y1="28" x2="22" y2="34" stroke="#ffaa00" strokeWidth="1.5" />
          </svg>
        </div>

        <button
          type="submit"
          disabled={state.submitting}
          className="px-8 py-2 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {state.submitting ? "[ sending... ]" : "[ send ]"}
        </button>

        {/* Right bird - flies to the RIGHT (opposite of where it's looking) */}
        <div 
          className={`relative w-10 h-10 transition-all ${
            birdsFlying 
              ? "animate-[fly-right_1.5s_ease-in-out_forwards]" 
              : "animate-[peck-right_0.8s_ease-in-out_infinite_0.4s]"
          }`}
        >
          <svg viewBox="0 0 40 40" className="w-full h-full scale-x-[-1]">
            {/* Body */}
            <ellipse cx="18" cy="22" rx="10" ry="8" fill="#b0b0b0" />
            {/* Wing */}
            <ellipse cx="16" cy="20" rx="6" ry="4" fill="#909090" className="origin-center animate-[wing-flap_0.25s_ease-in-out_infinite]" />
            {/* Head */}
            <circle cx="28" cy="18" r="6" fill="#b0b0b0" />
            {/* Eye */}
            <circle cx="30" cy="17" r="1.5" fill="#050508" />
            {/* Beak */}
            <polygon points="34,18 40,20 34,22" fill="#ff8800" />
            {/* Tail feathers */}
            <polygon points="8,20 2,16 4,22" fill="#808080" />
            <polygon points="8,22 1,22 4,26" fill="#707070" />
            {/* Legs */}
            <line x1="14" y1="28" x2="12" y2="34" stroke="#ff8800" strokeWidth="1.5" />
            <line x1="20" y1="28" x2="22" y2="34" stroke="#ff8800" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </form>
  )
}
