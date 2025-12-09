"use client"

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react'
import MayaAvatar from '@/components/MayaAvatar'

interface Message {
  id: string
  role: 'assistant' | 'user'
  content: string
  timestamp: Date
}

interface OnboardingData {
  twinName?: string
  tagline?: string
  personality?: string
  tone?: string
  publishChoice?: string
}

const ONBOARDING_STEPS = [
  {
    id: 'twinName',
    question: "Hi! I'm Maya, your AI assistant. I'm here to help you create your AI Twin. Let's get started! What should be the name of your twin?",
    field: 'twinName'
  },
  {
    id: 'tagline',
    question: "Perfect! Now, what's a catchy tagline or description for your AI Twin? Something like 'Turning coffee into code since 2019' or 'Your friendly neighborhood data wizard'.",
    field: 'tagline'
  },
  {
    id: 'personality',
    question: "What personality should your AI Twin have?",
    field: 'personality',
    options: ['Professional', 'Friendly', 'Witty', 'Custom']
  },
  {
    id: 'tone',
    question: "What conversation tone should your AI Twin use?",
    field: 'tone',
    options: ['Formal', 'Conversational', 'Casual', 'Custom']
  },
  {
    id: 'publishChoice',
    question: "Great! Your AI Twin is ready to be created. Would you like to publish it immediately or train it first?",
    field: 'publishChoice',
    options: ['Publish Now', 'Train First']
  }
]

export default function OnboardingChat() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({})
  const [userName, setUserName] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [currentCaption, setCurrentCaption] = useState('')
  const [userCaption, setUserCaption] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showOptions, setShowOptions] = useState(false)
  const [textInput, setTextInput] = useState('')
  const [showIntro, setShowIntro] = useState(true) // Show "Meet Maya" intro first

  // Speech recognition setup
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<any>(null) // Browser TTS
  const isSpeakingInProgressRef = useRef(false) // Prevent concurrent speak calls

  // Store the transcript in a ref so we can process it later
  const finalTranscriptRef = useRef<string>('')

  useEffect(() => {
    // Initialize speech recognition
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event: any) => {
        try {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join('')
          
          setUserCaption(transcript)
          
          if (event.results[0].isFinal) {
            finalTranscriptRef.current = transcript
          }
        } catch (error) {
          console.error('Speech recognition result error:', error)
        }
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
        // Process the final transcript when recognition ends
        if (finalTranscriptRef.current) {
          handleUserInput(finalTranscriptRef.current)
          finalTranscriptRef.current = ''
        }
      }
    }

    // Initialize speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
    }

    // Don't auto-start speech - wait for user to click "Let's Begin"
    // Speech will start when showIntro becomes false

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {
          // Ignore errors on cleanup
        }
      }
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [])

  const speakMessage = async (text: string, stepIndex?: number) => {
    const cleanText = text
    setCurrentCaption(cleanText)

    console.log('🎤 speakMessage called:', cleanText.substring(0, 50) + '...')

    // Prevent concurrent calls
    if (isSpeakingInProgressRef.current) {
      console.log('⚠️ Speech already in progress, ignoring this call')
      return
    }

    // Show options for current step
    const step = stepIndex !== undefined ? stepIndex : currentStep
    const currentStepData = ONBOARDING_STEPS[step]
    if (currentStepData && currentStepData.options) {
      setTimeout(() => setShowOptions(true), 1000)
    }

    if (!soundEnabled) {
      console.log('🔇 Sound is disabled, skipping')
      return
    }

    if (!synthRef.current) {
      console.error('Browser TTS not available')
      return
    }

    isSpeakingInProgressRef.current = true

    // Stop any currently playing audio
    console.log('🛑 Stopping any existing audio...')
    if (synthRef.current) {
      synthRef.current.cancel()
      console.log('  → Stopped browser TTS')
    }

    try {
      setIsSpeaking(true)

      const utterance = new SpeechSynthesisUtterance(cleanText)
      utterance.rate = 0.9
      utterance.pitch = 1.1
      utterance.volume = 1

      // Try to use a female voice
      const voices = synthRef.current.getVoices()
      const femaleVoice = voices.find((voice: any) =>
        voice.name.includes('Female') ||
        voice.name.includes('Samantha') ||
        voice.name.includes('Victoria') ||
        voice.name.includes('Karen')
      )
      if (femaleVoice) {
        utterance.voice = femaleVoice
      }

      utterance.onend = () => {
        setIsSpeaking(false)
        isSpeakingInProgressRef.current = false
        console.log('✅ Browser TTS finished')
      }

      utterance.onerror = () => {
        setIsSpeaking(false)
        isSpeakingInProgressRef.current = false
      }

      synthRef.current.speak(utterance)
      console.log('🔊 Playing browser TTS (native voice)')
    } catch (error) {
      console.error('Browser TTS error:', error)
      setIsSpeaking(false)
      isSpeakingInProgressRef.current = false
    }
  }

  const startListening = () => {
    if (!recognitionRef.current || isListening || isSpeaking) return
    
    setUserCaption('')
    setIsListening(true)
    recognitionRef.current.start()
  }

  const stopListening = () => {
    if (!recognitionRef.current) return
    
    recognitionRef.current.stop()
    setIsListening(false)
  }

  const handleUserInput = (input: string) => {
    const currentStepData = ONBOARDING_STEPS[currentStep]

    // Update onboarding data
    if (currentStepData.field) {
      setOnboardingData(prev => ({
        ...prev,
        [currentStepData.field]: input
      }))
    }

    // Clear captions after a delay
    setTimeout(() => {
      setUserCaption('')
      setShowOptions(false)
    }, 2000)

    // Move to next step
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1)
      setTimeout(() => {
        speakMessage(ONBOARDING_STEPS[currentStep + 1].question, currentStep + 1)
      }, 2500)
    } else {
      completeOnboarding()
    }
  }

  const handleOptionClick = (option: string) => {
    setUserCaption(option)

    const currentStepData = ONBOARDING_STEPS[currentStep]

    // Update onboarding data
    const updatedData = currentStepData.field
      ? { ...onboardingData, [currentStepData.field]: option }
      : onboardingData

    setOnboardingData(updatedData)

    // Clear captions and hide options after a delay
    setTimeout(() => {
      setUserCaption('')
      setShowOptions(false)
    }, 1500)

    // Move to next step
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1)
      setTimeout(() => {
        speakMessage(ONBOARDING_STEPS[currentStep + 1].question, currentStep + 1)
      }, 2000)
    } else {
      // Pass the updated data directly to avoid stale state
      completeOnboarding(updatedData)
    }
  }

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!textInput.trim() || isSpeaking) return
    
    setUserCaption(textInput)
    handleUserInput(textInput)
    setTextInput('')
  }

  const handleLetsBegin = () => {
    console.log('🚀 User clicked "Let\'s Begin" - starting conversation')
    setShowIntro(false)
    // Start Maya's first message immediately (no delay)
    speakMessage(ONBOARDING_STEPS[0].question, 0)
  }

  const completeOnboarding = async (finalData?: OnboardingData) => {
    setIsProcessing(true)
    const data = finalData || onboardingData
    const wantsToPublish = data.publishChoice === 'Publish Now'

    console.log('🎯 Onboarding complete! User choice:', data.publishChoice)
    console.log('🎯 Wants to publish:', wantsToPublish)
    console.log('🎯 Final data:', data)

    if (wantsToPublish) {
      speakMessage("Perfect! Let me create and publish your AI Twin now...")
    } else {
      speakMessage("Perfect! Let me create your AI Twin and prepare it for training...")
    }

    try {
      // Create the twin
      console.log('📡 Creating twin with data:', {
        twinName: data.twinName,
        tagline: data.tagline,
        personality: data.personality,
        tone: data.tone
      })

      const createResponse = await fetch('/api/twins/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          twinName: data.twinName || 'My Twin',
          tagline: data.tagline || 'An AI twin ready to help!',
          personality: data.personality?.toLowerCase() || 'friendly',
          tone: data.tone?.toLowerCase() || 'conversational',
          links: []
        })
      })

      console.log('📡 Create response status:', createResponse.status)
      const createResult = await createResponse.json()
      console.log('📡 Create result:', createResult)

      if (!createResult.success) {
        console.error('❌ Failed to create twin:', createResult.error)
        speakMessage("Sorry, there was an error creating your twin. Please try again.")
        setIsProcessing(false)
        return
      }

      console.log("✅ Twin created successfully:", createResult.twin)

      if (wantsToPublish) {
        console.log('📢 Publishing twin...')
        // Publish the twin
        const publishResponse = await fetch('/api/twins/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            twinId: createResult.twin.id
          })
        })

        console.log('📡 Publish response status:', publishResponse.status)
        const publishResult = await publishResponse.json()
        console.log('📡 Publish result:', publishResult)

        if (publishResult.success) {
          console.log('✅ Twin published successfully!')
          speakMessage("Awesome! Your AI Twin has been published successfully! Redirecting you to the home page...")
          setTimeout(() => {
            console.log('🏠 Redirecting to home page...')
            router.push('/')
          }, 3000)
        } else {
          console.error('❌ Failed to publish twin:', publishResult.error)
          speakMessage("Twin created but failed to publish. You can publish it later from your dashboard.")
          setTimeout(() => {
            console.log('🏠 Redirecting to home page anyway...')
            router.push('/')
          }, 3000)
        }
      } else {
        console.log('🎓 Redirecting to training...')
        // Redirect to training
        speakMessage("Great! Your AI Twin has been created successfully! Redirecting you to start training...")
        setTimeout(() => {
          console.log('📚 Redirecting to training page:', createResult.trainingUrl)
          router.push(createResult.trainingUrl)
        }, 3000)
      }
    } catch (error) {
      console.error('❌ Error in completeOnboarding:', error)
      speakMessage("Sorry, there was an error. Please try again.")
      setIsProcessing(false)
    }
  }

  const currentStepData = ONBOARDING_STEPS[currentStep]
  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100

  // Show intro screen first
  if (showIntro) {
    return (
      <div className="min-h-screen flex items-center justify-center relative"
           style={{
             backgroundColor: '#0a0a0a',
             backgroundImage: 'radial-gradient(circle at 50% 50%, #1a1a1a 0%, #0a0a0a 100%)'
           }}>
        {/* Main content */}
        <div className="w-full max-w-4xl px-8">
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
          >
            {/* Maya Avatar */}
            <motion.div
              className="mb-8 mx-auto w-fit"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <MayaAvatar size="xl" animated />
            </motion.div>

            <motion.h2
              className="text-5xl font-bold mb-6 text-white"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 1 }}
            >
              Meet Maya
            </motion.h2>
            <motion.p
              className="text-xl text-gray-300 max-w-2xl mx-auto mb-12"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
            >
              Your AI assistant who will help you create your AI Twin in just a few simple steps
            </motion.p>

            {/* Let's Begin button */}
            <motion.button
              onClick={handleLetsBegin}
              className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-black font-semibold rounded-lg transition-all transform hover:scale-105"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Let's Begin
            </motion.button>
          </motion.div>
        </div>

        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{ top: '20%', left: '10%' }}
          />
          <motion.div
            className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, -100, 0],
              y: [0, 100, 0],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{ bottom: '20%', right: '10%' }}
          />
        </div>
      </div>
    )
  }

  // Show chat interface after "Let's Begin" is clicked
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] relative overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-yellow-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gray-900">
        <motion.div
          className="h-full bg-gradient-to-r from-orange-500 to-yellow-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Close button */}
      <button
        onClick={() => router.push('/')}
        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Main content */}
      <div className="relative z-0 flex flex-col items-center w-full max-w-4xl px-4 pb-48">
        {/* Animated Gradient Orb */}
        <motion.div
          className="relative w-64 h-64 mb-8"
          animate={{
            scale: isSpeaking ? [1, 1.1, 1] : isListening ? [1, 1.05, 1] : 1,
          }}
          transition={{
            duration: isSpeaking ? 1.5 : 2,
            repeat: isSpeaking || isListening ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400 via-orange-500 to-yellow-500 opacity-80 blur-xl" />
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-orange-300 via-white to-yellow-400 opacity-60 blur-md" />
          <div className="relative w-full h-full rounded-full bg-gradient-to-br from-orange-400/90 via-white/80 to-yellow-500/90 shadow-2xl">
            {/* Inner glow effect */}
            <div className="absolute inset-4 rounded-full bg-white/30 blur-xl" />
            
            {/* Sound wave animation when speaking/listening */}
            {(isSpeaking || isListening) && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <motion.div
                      key={`wave-${index}`}
                      className="w-1 bg-white/60 rounded-full"
                      animate={{
                        height: isSpeaking ? ['20px', '40px', '20px'] : ['15px', '30px', '15px'],
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: index * 0.1,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Captions */}
        <div className="w-full max-w-2xl px-4 mb-8">
          <AnimatePresence mode="wait">
            {currentCaption && (
              <motion.div
                key="current-caption"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center mb-4"
              >
                <p className="text-xl text-white/90 leading-relaxed">{currentCaption}</p>
              </motion.div>
            )}
            
            {userCaption && (
              <motion.div
                key="user-caption"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center"
              >
                <p className="text-lg text-gray-400 italic">&ldquo;{userCaption}&rdquo;</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Options (if available) */}
        <AnimatePresence>
          {showOptions && currentStepData.options && !isListening && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-3xl px-4 mb-8"
            >
              <p className="text-center text-sm text-gray-400 mb-6">Choose an option or type your own answer:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {currentStepData.options.map((option, index) => (
                  <motion.button
                    key={`${currentStep}-option-${index}-${option}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleOptionClick(option)}
                    className="px-6 py-4 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-sm border border-orange-500/40 rounded-2xl text-white hover:from-orange-500/20 hover:to-orange-500/10 hover:border-orange-500/60 transition-all font-medium shadow-lg hover:shadow-orange-500/20"
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        {!isSpeaking && !isListening && !userCaption && !showOptions && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-gray-400 text-sm mt-6"
          >
            Tap the microphone to speak or type below
          </motion.p>
        )}
      </div>

      {/* Bottom Controls Section */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/95 to-black/50 backdrop-blur-sm z-50">
        <div className="max-w-2xl mx-auto">
          {/* Controls */}
          <div className="flex items-center justify-center gap-6 mb-6">
            {/* Microphone button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={isListening ? stopListening : startListening}
              disabled={isSpeaking || isProcessing}
              className={`p-5 rounded-full transition-all ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isListening ? (
                <MicOff className="h-7 w-7 text-white" />
              ) : (
                <Mic className="h-7 w-7 text-white" />
              )}
            </motion.button>

            {/* Sound toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                const newSoundState = !soundEnabled
                setSoundEnabled(newSoundState)

                // Stop audio immediately
                if (synthRef.current) {
                  synthRef.current.cancel()
                }

                // Reset state flags
                isSpeakingInProgressRef.current = false
                setIsSpeaking(false)

                console.log(`🔊 Sound ${newSoundState ? 'enabled' : 'disabled'}`)
              }}
              className="p-5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
            >
              {soundEnabled ? (
                <Volume2 className="h-7 w-7 text-white" />
              ) : (
                <VolumeX className="h-7 w-7 text-white" />
              )}
            </motion.button>
          </div>

          {/* Text Input */}
          <form onSubmit={handleTextSubmit} className="relative z-10">
            <div className="relative">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your answer here..."
                disabled={isSpeaking || isProcessing}
                suppressHydrationWarning
                className="w-full px-6 py-4 pr-16 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-orange-500/50 focus:bg-white/15 transition-all disabled:opacity-50 pointer-events-auto"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isSpeaking || isProcessing}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg 
                  className="w-5 h-5 text-black" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" 
                  />
                </svg>
              </button>
            </div>
            <p className="text-center text-xs text-gray-500 mt-2">
              Press Enter to send • Use microphone for voice input
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}