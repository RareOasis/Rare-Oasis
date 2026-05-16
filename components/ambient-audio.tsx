"use client"

import { useState, useRef, useCallback } from "react"

// Organic ambient sound generator with birds, wind, fire and nature sounds
class OrganicAmbientGenerator {
  private audioContext: AudioContext | null = null
  private masterGain: GainNode | null = null
  private isRunning = false
  private timeouts: NodeJS.Timeout[] = []
  private activeNodes: Set<AudioNode> = new Set()

  async start() {
    if (this.isRunning) return
    
    this.audioContext = new AudioContext()
    this.masterGain = this.audioContext.createGain()
    this.masterGain.gain.value = 0.5
    this.masterGain.connect(this.audioContext.destination)
    this.isRunning = true

    // Start all ambient layers
    this.createSoftWind()
    this.createBirdChirps()
    this.createFireCrackling()
    this.createDistantWater()
  }

  // Soft organic wind with natural fluctuations
  private createSoftWind() {
    if (!this.audioContext || !this.masterGain) return

    const ctx = this.audioContext
    
    // Pink noise for more natural wind sound (less harsh than white noise)
    const bufferSize = ctx.sampleRate * 4
    const pinkBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = pinkBuffer.getChannelData(0)
    
    // Pink noise generation using Paul Kellet's refined method
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
      b6 = white * 0.115926
    }

    const windSource = ctx.createBufferSource()
    windSource.buffer = pinkBuffer
    windSource.loop = true

    // Very gentle lowpass for soft wind
    const windFilter = ctx.createBiquadFilter()
    windFilter.type = "lowpass"
    windFilter.frequency.value = 600
    windFilter.Q.value = 0.5

    // Volume modulation for wind gusts
    const windGain = ctx.createGain()
    windGain.gain.value = 0.12

    // Create natural wind gusts
    const modulateWind = () => {
      if (!this.isRunning || !ctx) return
      const now = ctx.currentTime
      const gustDuration = 2 + Math.random() * 4
      const gustIntensity = 0.08 + Math.random() * 0.1
      
      windGain.gain.setValueAtTime(windGain.gain.value, now)
      windGain.gain.linearRampToValueAtTime(gustIntensity, now + gustDuration * 0.3)
      windGain.gain.linearRampToValueAtTime(0.1, now + gustDuration)
      
      const timeout = setTimeout(modulateWind, gustDuration * 1000)
      this.timeouts.push(timeout)
    }
    
    windSource.connect(windFilter)
    windFilter.connect(windGain)
    windGain.connect(this.masterGain)
    windSource.start()
    
    this.activeNodes.add(windSource)
    modulateWind()
  }

  // Realistic bird chirps with varied melodies
  private createBirdChirps() {
    if (!this.audioContext || !this.masterGain) return

    const ctx = this.audioContext
    const master = this.masterGain

    // Different bird types with their frequency patterns
    const birdPatterns = [
      // Small songbird - quick high chirps
      { baseFreq: 2800, freqVariation: 400, duration: 0.08, notes: [1, 1.2, 1.1, 1.3], interval: 0.06 },
      // Medium bird - melodic calls
      { baseFreq: 1800, freqVariation: 300, duration: 0.15, notes: [1, 0.8, 1.2], interval: 0.12 },
      // Distant bird - longer calls
      { baseFreq: 1200, freqVariation: 200, duration: 0.25, notes: [1, 1.1], interval: 0.2 },
    ]

    const playBirdCall = () => {
      if (!this.isRunning || !ctx) return

      const pattern = birdPatterns[Math.floor(Math.random() * birdPatterns.length)]
      const startFreq = pattern.baseFreq + (Math.random() - 0.5) * pattern.freqVariation
      const volume = 0.03 + Math.random() * 0.04 // Soft birds
      
      let noteTime = ctx.currentTime

      pattern.notes.forEach((multiplier, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        
        // Sine wave for pure bird tone
        osc.type = "sine"
        osc.frequency.value = startFreq * multiplier
        
        // Add slight vibrato
        const vibrato = ctx.createOscillator()
        const vibratoGain = ctx.createGain()
        vibrato.frequency.value = 15 + Math.random() * 10
        vibratoGain.gain.value = 30
        vibrato.connect(vibratoGain)
        vibratoGain.connect(osc.frequency)
        
        // Natural envelope
        gain.gain.setValueAtTime(0, noteTime)
        gain.gain.linearRampToValueAtTime(volume, noteTime + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + pattern.duration)
        
        osc.connect(gain)
        gain.connect(master)
        
        osc.start(noteTime)
        osc.stop(noteTime + pattern.duration + 0.05)
        vibrato.start(noteTime)
        vibrato.stop(noteTime + pattern.duration + 0.05)
        
        noteTime += pattern.interval
      })

      // Random interval between bird calls (3-12 seconds)
      const nextCall = 3000 + Math.random() * 9000
      const timeout = setTimeout(playBirdCall, nextCall)
      this.timeouts.push(timeout)
    }

    // Start multiple bird "threads" for more natural forest feel
    playBirdCall()
    const timeout1 = setTimeout(playBirdCall, 2000 + Math.random() * 3000)
    const timeout2 = setTimeout(playBirdCall, 5000 + Math.random() * 4000)
    this.timeouts.push(timeout1, timeout2)
  }

  // Realistic fire with crackling wood and embers
  private createFireCrackling() {
    if (!this.audioContext || !this.masterGain) return

    const ctx = this.audioContext
    const master = this.masterGain

    // Base fire rumble (very soft, organic)
    const rumbleSize = ctx.sampleRate * 2
    const rumbleBuffer = ctx.createBuffer(1, rumbleSize, ctx.sampleRate)
    const rumbleData = rumbleBuffer.getChannelData(0)
    
    // Brown noise for deep fire rumble
    let lastOut = 0
    for (let i = 0; i < rumbleSize; i++) {
      const white = Math.random() * 2 - 1
      lastOut = (lastOut + (0.02 * white)) / 1.02
      rumbleData[i] = lastOut * 3.5
    }

    const rumbleSource = ctx.createBufferSource()
    rumbleSource.buffer = rumbleBuffer
    rumbleSource.loop = true

    const rumbleFilter = ctx.createBiquadFilter()
    rumbleFilter.type = "lowpass"
    rumbleFilter.frequency.value = 150

    const rumbleGain = ctx.createGain()
    rumbleGain.gain.value = 0.25

    rumbleSource.connect(rumbleFilter)
    rumbleFilter.connect(rumbleGain)
    rumbleGain.connect(master)
    rumbleSource.start()
    this.activeNodes.add(rumbleSource)

    // Individual crackle/pop sounds
    const playCrackle = () => {
      if (!this.isRunning || !ctx) return

      const crackleType = Math.random()
      
      if (crackleType < 0.6) {
        // Small crackle - high frequency pop
        const crackleLen = 0.02 + Math.random() * 0.04
        const crackleBuffer = ctx.createBuffer(1, ctx.sampleRate * crackleLen, ctx.sampleRate)
        const crackleData = crackleBuffer.getChannelData(0)
        
        for (let i = 0; i < crackleBuffer.length; i++) {
          const t = i / crackleBuffer.length
          crackleData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15) * (Math.random() > 0.3 ? 1 : 0)
        }

        const crackle = ctx.createBufferSource()
        crackle.buffer = crackleBuffer

        const crackleFilter = ctx.createBiquadFilter()
        crackleFilter.type = "highpass"
        crackleFilter.frequency.value = 800 + Math.random() * 1500

        const crackleGain = ctx.createGain()
        crackleGain.gain.value = 0.08 + Math.random() * 0.1

        crackle.connect(crackleFilter)
        crackleFilter.connect(crackleGain)
        crackleGain.connect(master)
        crackle.start()
      } else if (crackleType < 0.85) {
        // Medium pop - wood shifting
        const popLen = 0.05 + Math.random() * 0.08
        const popBuffer = ctx.createBuffer(1, ctx.sampleRate * popLen, ctx.sampleRate)
        const popData = popBuffer.getChannelData(0)
        
        for (let i = 0; i < popBuffer.length; i++) {
          const t = i / popBuffer.length
          popData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8) * Math.sin(t * Math.PI * 3)
        }

        const pop = ctx.createBufferSource()
        pop.buffer = popBuffer

        const popFilter = ctx.createBiquadFilter()
        popFilter.type = "bandpass"
        popFilter.frequency.value = 400 + Math.random() * 600
        popFilter.Q.value = 2

        const popGain = ctx.createGain()
        popGain.gain.value = 0.12 + Math.random() * 0.08

        pop.connect(popFilter)
        popFilter.connect(popGain)
        popGain.connect(master)
        pop.start()
      } else {
        // Big crack - branch breaking
        const bigLen = 0.1 + Math.random() * 0.15
        const bigBuffer = ctx.createBuffer(1, ctx.sampleRate * bigLen, ctx.sampleRate)
        const bigData = bigBuffer.getChannelData(0)
        
        for (let i = 0; i < bigBuffer.length; i++) {
          const t = i / bigBuffer.length
          bigData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 5) * (1 + Math.sin(t * 50) * 0.3)
        }

        const big = ctx.createBufferSource()
        big.buffer = bigBuffer

        const bigGain = ctx.createGain()
        bigGain.gain.value = 0.15 + Math.random() * 0.1

        big.connect(bigGain)
        bigGain.connect(master)
        big.start()
      }

      // Random timing between crackles (50-400ms for constant fire activity)
      const nextCrackle = 50 + Math.random() * 350
      const timeout = setTimeout(playCrackle, nextCrackle)
      this.timeouts.push(timeout)
    }

    playCrackle()
  }

  // Distant water/stream sound
  private createDistantWater() {
    if (!this.audioContext || !this.masterGain) return

    const ctx = this.audioContext
    
    const waterSize = ctx.sampleRate * 3
    const waterBuffer = ctx.createBuffer(1, waterSize, ctx.sampleRate)
    const waterData = waterBuffer.getChannelData(0)
    
    // Create flowing water texture
    for (let i = 0; i < waterSize; i++) {
      const t = i / ctx.sampleRate
      waterData[i] = (Math.random() * 2 - 1) * (0.8 + Math.sin(t * 2) * 0.2)
    }

    const waterSource = ctx.createBufferSource()
    waterSource.buffer = waterBuffer
    waterSource.loop = true

    // Bandpass for water frequency range
    const waterFilter = ctx.createBiquadFilter()
    waterFilter.type = "bandpass"
    waterFilter.frequency.value = 1200
    waterFilter.Q.value = 0.5

    // Second filter for smoothness
    const waterFilter2 = ctx.createBiquadFilter()
    waterFilter2.type = "lowpass"
    waterFilter2.frequency.value = 2000

    const waterGain = ctx.createGain()
    waterGain.gain.value = 0.06 // Very subtle in background

    waterSource.connect(waterFilter)
    waterFilter.connect(waterFilter2)
    waterFilter2.connect(waterGain)
    waterGain.connect(this.masterGain)
    waterSource.start()
    
    this.activeNodes.add(waterSource)
  }

  stop() {
    this.isRunning = false
    
    // Clear all timeouts
    this.timeouts.forEach(t => clearTimeout(t))
    this.timeouts = []
    
    // Stop all active source nodes
    this.activeNodes.forEach(node => {
      if (node instanceof AudioBufferSourceNode || node instanceof OscillatorNode) {
        try { node.stop() } catch {}
      }
    })
    this.activeNodes.clear()
    
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    this.masterGain = null
  }
}

export function AmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false)
  const generatorRef = useRef<OrganicAmbientGenerator | null>(null)

  const toggleAudio = useCallback(async () => {
    if (isPlaying) {
      generatorRef.current?.stop()
      generatorRef.current = null
      setIsPlaying(false)
    } else {
      generatorRef.current = new OrganicAmbientGenerator()
      await generatorRef.current.start()
      setIsPlaying(true)
    }
  }, [isPlaying])

  return (
    <button
      onClick={toggleAudio}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2 bg-input/80 backdrop-blur-sm border border-border hover:border-primary/50 transition-all duration-300 group"
      aria-label={isPlaying ? "Pause ambient sounds" : "Play ambient sounds"}
    >
      {/* Sound wave visualization */}
      <div className="flex items-center gap-[2px] h-4">
        {[1, 2, 3, 4, 5].map((bar) => (
          <div
            key={bar}
            className={`w-[2px] bg-primary transition-all duration-150 ${
              isPlaying 
                ? "animate-pulse" 
                : "h-1"
            }`}
            style={{
              height: isPlaying ? `${8 + (bar % 3) * 4}px` : "4px",
              animationDelay: `${bar * 0.1}s`,
            }}
          />
        ))}
      </div>
      
      <span className="font-mono text-xs text-muted-foreground group-hover:text-primary transition-colors">
        {isPlaying ? "[ pause ]" : "[ play ]"}
      </span>
      
      {/* Play/Pause icon */}
      <div className="w-4 h-4 flex items-center justify-center">
        {isPlaying ? (
          <div className="flex gap-[2px]">
            <div className="w-[3px] h-3 bg-primary" />
            <div className="w-[3px] h-3 bg-primary" />
          </div>
        ) : (
          <div 
            className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-primary border-b-[6px] border-b-transparent"
          />
        )}
      </div>
    </button>
  )
}
