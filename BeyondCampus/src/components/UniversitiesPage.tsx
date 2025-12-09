"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Search, GraduationCap, Users, ChevronRight, MoreVertical, User, Settings, LogOut, Home, Compass, Brain, LayoutDashboard, Target, Lock } from "lucide-react"
import { cn } from '@/lib/utils'
import MayaCommandBar from "./MayaCommandBar"

// API University type from database (matches new schema)
interface UniversityAPI {
  id: string
  name: string
  short_name: string | null
  country: string
  city: string | null
  location: string
  world_ranking: number | null
  country_ranking: number | null
  qs_ranking: number | null
  times_ranking: number | null
  programs: { name: string; level: string }[] | null  // Now JSONB
  tuition_min: number | null
  tuition_max: number | null
  currency: string | null
  admission_rate: number | null  // Changed from acceptance_rate
  application_fee: number | null
  requirements: any | null
  application_deadline: string | null
  intake_seasons: string[] | null
  website_url: string | null  // Changed from website
  logo_url: string | null
  banner_url: string | null
  description: string | null
  highlights: string[] | null
  student_count: number | null
  international_students_percent: number | null
  metadata: any | null
  created_at: string
  updated_at: string
}

// Display University type for frontend
interface University {
  id: string
  name: string
  location: string
  specialty: string
  studentCount: string
  logo: string
  logoColor: string
  category: string
  description: string
}

export default function UniversitiesPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [searchQuery, setSearchQuery] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sidebarWidth, setSidebarWidth] = useState(320)
  const [isResizing, setIsResizing] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // State for universities from API
  const [universities, setUniversities] = useState<University[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Helper functions
  const getLogoColor = (name: string): string => {
    const colors = [
      'bg-red-600', 'bg-blue-600', 'bg-green-600', 'bg-purple-600',
      'bg-yellow-600', 'bg-pink-600', 'bg-indigo-600', 'bg-orange-600',
      'bg-red-700', 'bg-blue-700', 'bg-gray-700', 'bg-blue-900'
    ]
    const index = name.charCodeAt(0) % colors.length
    return colors[index]
  }

  const categorizeUniversity = (uni: UniversityAPI): string => {
    if (uni.world_ranking && uni.world_ranking <= 20) return 'ivy'
    const techPrograms = ['Computer Science', 'Engineering', 'Technology', 'Robotics']
    if (uni.programs?.some(p => techPrograms.some(tp => p.name.includes(tp)))) return 'tech'
    return 'public'
  }

  const formatTuition = (min: number | null, max: number | null, currency: string | null): string => {
    if (!min && !max) return 'Contact for info'
    const symbol = currency === 'USD' ? '$' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : currency || ''
    if (min && max) {
      return `${symbol}${(min/1000).toFixed(0)}k-${symbol}${(max/1000).toFixed(0)}k`
    }
    return `${symbol}${((min || max || 0)/1000).toFixed(0)}k`
  }

  const transformUniversity = (uni: UniversityAPI): University => ({
    id: uni.id,
    name: uni.name,
    location: uni.location || `${uni.city || ''}, ${uni.country}`.trim(),
    specialty: uni.programs?.[0]?.name || 'Various Programs',
    studentCount: formatTuition(uni.tuition_min, uni.tuition_max, uni.currency),
    logo: (uni.short_name || uni.name.split(' ').map(w => w[0]).join('')).slice(0, 3).toUpperCase(),
    logoColor: getLogoColor(uni.name),
    category: categorizeUniversity(uni),
    description: uni.description || `${uni.name} is a leading institution in ${uni.country}`
  })

  // Fetch universities from API
  useEffect(() => {
    const fetchUniversities = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch('/api/universities?limit=50&sort=ranking')
        if (!response.ok) throw new Error('Failed to fetch universities')
        const data = await response.json()
        const apiUniversities: UniversityAPI[] = data.universities || []
        // Transform API data to display format
        const transformed = apiUniversities.map(transformUniversity)
        setUniversities(transformed)
      } catch (err) {
        console.error('Error fetching universities:', err)
        setError('Failed to load universities')
        setUniversities([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchUniversities()
  }, [])

  // Categories
  const categories = [
    { id: "for-you", title: "For You", universities: universities.slice(0, 8) },
    { id: "ivy", title: "Ivy League Schools", universities: universities.filter(u => u.category === "ivy") },
    { id: "tech", title: "Tech-Focused Universities", universities: universities.filter(u => u.category === "tech") },
    { id: "public", title: "Top Public Universities", universities: universities.filter(u => u.category === "public") },
  ]

  // Load saved sidebar width from localStorage (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedWidth = localStorage.getItem("sidebarWidth")
      if (savedWidth) {
        setSidebarWidth(Number(savedWidth))
      }
    }
  }, [])

  // Handle resize functionality (same as chat interface)
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return
      
      const newWidth = e.clientX
      if (newWidth >= 200 && newWidth <= 400) {
        setSidebarWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false)
        localStorage.setItem("sidebarWidth", sidebarWidth.toString())
      }
    }

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
  }, [isResizing, sidebarWidth])

  // Handle scroll detection for shadow effect
  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        setIsScrolled(contentRef.current.scrollTop > 10)
      }
    }

    const contentElement = contentRef.current
    if (contentElement) {
      contentElement.addEventListener('scroll', handleScroll)
    }

    return () => {
      if (contentElement) {
        contentElement.removeEventListener('scroll', handleScroll)
      }
    }
  }, [])

  // Handle university card click
  const handleUniversityClick = (university: University) => {
    console.log("Clicked university:", university.name)
    router.push(`/university/${university.id}`)
  }

  // Handle connect button click
  const handleConnectClick = (e: React.MouseEvent, university: University) => {
    e.stopPropagation() // Prevent card click
    console.log("Connect with:", university.name)
    // TODO: Implement connect functionality
    alert(`Connecting with ${university.name}...`)
  }


  // University card component
  const UniversityCard = ({ university }: { university: University }) => (
    <div 
      className="group relative bg-[#0f0f0f] rounded-xl border border-gray-800/50 overflow-hidden hover:bg-[#151515] hover:border-gray-700 hover:shadow-xl transition-all duration-300 ease-out cursor-pointer flex"
      onClick={() => handleUniversityClick(university)}
      style={{ width: '420px', height: '140px' }}
    >
      {/* Left Side - Logo/Image Container */}
      <div className="w-[120px] h-[140px] shrink-0 p-2">
        <div className={cn(
          "w-full h-full rounded-lg flex items-center justify-center",
          university.logoColor
        )}>
          <span className="text-white font-bold text-2xl drop-shadow-md">{university.logo}</span>
        </div>
      </div>
      
      {/* Right Side - Text Content */}
      <div className="flex-1 pl-3 pr-4 py-5 flex flex-col">
        {/* Top Section */}
        <div className="flex-1">
          {/* University Name */}
          <h3 className="font-bold text-white text-[18px] leading-tight mb-1.5">
            {university.name}
          </h3>
          
          {/* Location */}
          <p className="text-[#9CA3AF] text-[15px] mb-2">
            {university.location}
          </p>
          
          {/* Streaming Description */}
          <p className="text-[#B0B7C3] text-[13px] leading-relaxed">
            {university.description}
          </p>
        </div>
        
      </div>
    </div>
  )

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-screen bg-[#000000] items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading universities...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-screen bg-[#000000] items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#000000]">
      {/* Sidebar - Same as chat interface */}
      <div
        ref={sidebarRef}
        className={cn(
          "flex flex-col border-r border-gray-800/50 bg-[#0a0a0a] transition-all duration-300 relative",
          !sidebarOpen && "w-0 overflow-hidden"
        )}
        style={sidebarOpen ? { width: `${sidebarWidth}px` } : {}}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-bold text-lg">BeyondCampus</h2>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Navigation Menu */}
          <nav className="p-4 space-y-2 border-b border-border/30">
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/")}
            >
              <Home className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">Home</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/explore")}
            >
              <Compass className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">Explore People</span>
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start text-left h-10 px-4 rounded-md"
            >
              <GraduationCap className="h-4 w-4 mr-3 text-primary" />
              <span className="text-[15px] font-medium">Universities</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/explore/my-twin")}
            >
              <Brain className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">My Twin</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/workspace")}
            >
              <LayoutDashboard className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">My Workspace</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/roadmap")}
            >
              <Target className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">Roadmap</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/applications")}
            >
              <GraduationCap className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">Applications</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-left hover:bg-accent/50 rounded-md h-10 px-4 transition-all duration-200 group"
              onClick={() => router.push("/documents")}
            >
              <Lock className="h-4 w-4 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-[15px] font-medium">Documents</span>
            </Button>
          </nav>
          
          {/* User Account Section */}
          <div className="mt-auto border-t border-border/50">
            <div className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                    {session?.user?.name
                      ? session.user.name.split(' ').map(n => n[0]).join('').toUpperCase()
                      : session?.user?.email?.[0].toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium truncate">
                    {session?.user?.name || session?.user?.email || 'User'}
                  </p>
                  <p className="text-xs text-muted-foreground/70">Student</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-secondary/70 opacity-60 hover:opacity-100"
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push("/profile")}>
                      <User className="h-4 w-4 mr-2" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={() => signOut()}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>

        {/* Resize Handle */}
        {sidebarOpen && (
          <div
            className={cn(
              "absolute top-0 -right-1 w-3 h-full cursor-col-resize group",
              isResizing && "bg-primary/10"
            )}
            onMouseDown={handleMouseDown}
          >
            <div className={cn(
              "absolute left-1 top-0 w-1 h-full bg-border group-hover:bg-primary/30 transition-colors",
              isResizing && "bg-primary/50"
            )} />
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-800/50 bg-[#0a0a0a]">
          <div className="p-6 pb-0">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">
                Welcome back, John
              </h1>
              <p className="text-gray-400">
                Discover your perfect university match from over 1,000 institutions worldwide
              </p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div ref={contentRef} className="flex-1 overflow-y-auto bg-[#050505] relative">
          {/* Maya Command Bar - Sticky */}
          <div className={cn(
            "sticky top-0 z-40 bg-[#0a0a0a] border-b border-gray-800/50 transition-shadow duration-300",
            isScrolled && "shadow-lg shadow-black/50"
          )}>
            <div className="p-6 pt-8">
              <MayaCommandBar 
                context="universities"
                placeholder="Ask about universities, rankings, or programs..."
                onAction={(action) => {
                  console.log('Maya action:', action)
                  
                  // Handle navigation
                  if (action.type === 'navigate') {
                    router.push(action.page)
                  }
                  
                  // Handle questions about universities
                  if (action.type === 'question') {
                    // This would connect to your AI backend
                    console.log('Question:', action.content)
                  }
                }}
              />
            </div>
          </div>
          <div className="p-8">

            {/* For You Section */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">For You</h2>
                  <p className="text-sm text-gray-500 mt-1">Personalized recommendations based on your profile</p>
                </div>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                  View all <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              <div style={{ overflowX: 'auto', paddingBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '16px', width: 'max-content' }}>
                  {categories[0].universities.map((university) => (
                    <UniversityCard key={university.id} university={university} />
                  ))}
                </div>
              </div>
            </section>

            {/* Category Sections */}
            {categories.slice(1).map((category) => (
              <section key={category.id} className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{category.title}</h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {category.id === 'ivy' && 'Elite institutions with rich history and tradition'}
                      {category.id === 'tech' && 'Leading the innovation in STEM fields'}
                      {category.id === 'public' && 'Excellence in education with affordable tuition'}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                    View all <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                <div style={{ overflowX: 'auto', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '16px', width: 'max-content' }}>
                    {category.universities.map((university) => (
                      <UniversityCard key={university.id} university={university} />
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}