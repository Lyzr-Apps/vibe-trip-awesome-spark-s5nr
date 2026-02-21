'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  FiMapPin, FiCoffee, FiMusic, FiStar, FiCamera, FiCompass, FiSend,
  FiMessageCircle, FiChevronRight, FiChevronLeft, FiClock, FiDollarSign,
  FiUsers, FiSearch, FiRefreshCw, FiNavigation, FiMap, FiHeart, FiX,
  FiArrowRight, FiArrowLeft, FiBookOpen
} from 'react-icons/fi'
import { IoMdWalk } from 'react-icons/io'
import { MdDirectionsCar, MdDirectionsBike, MdNightlife, MdFastfood, MdLocalCafe, MdPark, MdShoppingBag, MdRoofing } from 'react-icons/md'
import { GiDiamondRing, GiGraduateCap, GiBriefcase, GiRunningNinja, GiPartyPopper, GiWallet, GiGemChain } from 'react-icons/gi'
import { BsMoonStars } from 'react-icons/bs'
import { HiSparkles } from 'react-icons/hi'

// ─── Constants ───
const AGENT_ID = '6999619d72a2e3b0eaab9771'

const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '30 20% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '0 0% 100%',
  '--muted': '30 20% 92%',
  '--muted-foreground': '20 10% 45%',
  '--border': '30 20% 88%',
  '--ring': '24 95% 53%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--radius': '0.875rem',
} as React.CSSProperties

// ─── Types ───
interface Spot {
  name: string
  type: string
  tagline: string
  description: string
  priceRange: string
  vibe: string
  rating: number
  estimatedTime: string
  address: string
  coordinates: { lat: number; lng: number }
  hours: string
  tips: string
}

interface ItineraryStop {
  spotName: string
  arrivalTime: string
  duration: string
  travelToNext: string
  transportMode: string
  travelDistance: string
}

interface VibeCuratorResponse {
  spots: Spot[]
  itinerary: {
    stops: ItineraryStop[]
    totalDuration: string
    totalDistance: string
  }
  vibeMessage: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// ─── Sample Data ───
const SAMPLE_DATA: VibeCuratorResponse = {
  spots: [
    {
      name: 'The Third Wave',
      type: 'cafe',
      tagline: 'Where caffeine meets consciousness',
      description: 'A cozy specialty coffee shop with exposed brick walls, vinyl records on the shelves, and baristas who treat coffee like art. Perfect for slow mornings.',
      priceRange: '$$',
      vibe: 'Chill',
      rating: 4.7,
      estimatedTime: '45 min',
      address: '12 Oak Street, Downtown',
      coordinates: { lat: 40.7128, lng: -74.006 },
      hours: '7:00 AM - 9:00 PM',
      tips: 'Try the cold brew flight. Grab the window seat for people-watching.',
    },
    {
      name: 'Sunset Point',
      type: 'viewpoint',
      tagline: 'Golden hour therapy, no appointment needed',
      description: 'A scenic overlook on the eastern ridge with panoramic views of the skyline. Best visited during late afternoon when the light paints everything amber.',
      priceRange: '$',
      vibe: 'Romantic',
      rating: 4.9,
      estimatedTime: '30 min',
      address: 'Ridge Park Trail, East Hills',
      coordinates: { lat: 40.715, lng: -73.998 },
      hours: 'Open 24 hours',
      tips: 'Bring a blanket. The benches fill up fast on weekends.',
    },
    {
      name: 'Neon Alley',
      type: 'bar',
      tagline: 'Where strangers become stories',
      description: 'An underground speakeasy-style cocktail bar with live jazz on Thursdays. The bartender remembers your name after one visit.',
      priceRange: '$$$',
      vibe: 'Energetic',
      rating: 4.5,
      estimatedTime: '1.5 hours',
      address: '88B Underground Lane, Arts District',
      coordinates: { lat: 40.72, lng: -74.002 },
      hours: '6:00 PM - 2:00 AM',
      tips: 'Order the signature "Neon Dream." Ask for the hidden menu.',
    },
    {
      name: 'Green Chapter',
      type: 'bookstore',
      tagline: 'Smell old pages, feel young again',
      description: 'A two-story independent bookstore with a reading nook upstairs, a resident cat named Hemingway, and the best curated fiction section in the city.',
      priceRange: '$',
      vibe: 'Artsy',
      rating: 4.8,
      estimatedTime: '1 hour',
      address: '45 Maple Avenue, Old Town',
      coordinates: { lat: 40.718, lng: -74.01 },
      hours: '10:00 AM - 8:00 PM',
      tips: 'Check the staff picks shelf. They host poetry nights on Fridays.',
    },
    {
      name: 'Street Bites Market',
      type: 'restaurant',
      tagline: 'Every stall is a passport stamp',
      description: 'An open-air food market with 20+ vendors serving everything from Thai basil rolls to wood-fired pizza. Live acoustic music on weekends.',
      priceRange: '$$',
      vibe: 'Energetic',
      rating: 4.6,
      estimatedTime: '1 hour',
      address: '200 Market Row, Riverfront',
      coordinates: { lat: 40.71, lng: -73.995 },
      hours: '11:00 AM - 10:00 PM',
      tips: 'Come hungry. Share plates across stalls for the full experience.',
    },
  ],
  itinerary: {
    stops: [
      { spotName: 'The Third Wave', arrivalTime: '10:00 AM', duration: '45 min', travelToNext: '12 min walk', transportMode: 'walking', travelDistance: '0.8 km' },
      { spotName: 'Green Chapter', arrivalTime: '11:00 AM', duration: '1 hour', travelToNext: '8 min walk', transportMode: 'walking', travelDistance: '0.5 km' },
      { spotName: 'Street Bites Market', arrivalTime: '12:15 PM', duration: '1 hour', travelToNext: '15 min drive', transportMode: 'driving', travelDistance: '4.2 km' },
      { spotName: 'Sunset Point', arrivalTime: '5:30 PM', duration: '30 min', travelToNext: '20 min drive', transportMode: 'driving', travelDistance: '6.1 km' },
      { spotName: 'Neon Alley', arrivalTime: '7:00 PM', duration: '1.5 hours', travelToNext: '-', transportMode: 'walking', travelDistance: '-' },
    ],
    totalDuration: '6 hours 30 min',
    totalDistance: '11.6 km',
  },
  vibeMessage: 'Your city is about to hit different. From artisan brews to neon-lit nights, this lineup is curated for maximum chill with just enough chaos to keep it interesting.',
}

// ─── Occasions Config ───
const OCCASIONS = [
  { label: 'Wedding', icon: GiDiamondRing },
  { label: 'College Fest', icon: GiGraduateCap },
  { label: 'Work Trip', icon: GiBriefcase },
  { label: 'Family Visit', icon: FiUsers },
  { label: 'Just Escaping Life', icon: GiRunningNinja },
]

const MOODS = [
  { label: 'Low-key Vibes', icon: FiCoffee, desc: 'Chill cafes, quiet parks' },
  { label: 'Food Coma', icon: MdFastfood, desc: 'Street food, restaurants' },
  { label: 'Night Out', icon: BsMoonStars, desc: 'Bars, clubs, live music' },
  { label: 'Explore Stuff', icon: FiCompass, desc: 'Views, art, bookstores' },
]

const INTERESTS = [
  'Coffee', 'Street Food', 'Bookstores', 'Viewpoints', 'Live Music',
  'Rooftops', 'Art Galleries', 'Parks', 'Shopping', 'Nightlife',
]

const BUDGETS = [
  { label: 'Broke but hopeful', icon: GiWallet, value: '$' },
  { label: 'Decent wallet', icon: FiDollarSign, value: '$$' },
  { label: 'Make it bougie', icon: GiGemChain, value: '$$$' },
]

const AGES = ['Teens', '20s', '30+', 'Family mode']

// ─── Helpers ───
function parseAgentResponse(result: any): VibeCuratorResponse | null {
  try {
    let data = result?.response?.result
    if (!data) return null
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return null
      }
    }
    if (!data || typeof data !== 'object') return null
    return {
      spots: Array.isArray(data.spots) ? data.spots : [],
      itinerary: data.itinerary && typeof data.itinerary === 'object' ? {
        stops: Array.isArray(data.itinerary?.stops) ? data.itinerary.stops : [],
        totalDuration: data.itinerary?.totalDuration || '',
        totalDistance: data.itinerary?.totalDistance || '',
      } : { stops: [], totalDuration: '', totalDistance: '' },
      vibeMessage: data.vibeMessage || '',
    }
  } catch {
    return null
  }
}

function getSpotIcon(type: string) {
  const t = (type || '').toLowerCase()
  if (t.includes('cafe') || t.includes('coffee')) return MdLocalCafe
  if (t.includes('bar') || t.includes('club') || t.includes('night')) return MdNightlife
  if (t.includes('park') || t.includes('garden')) return MdPark
  if (t.includes('view') || t.includes('scenic')) return FiCamera
  if (t.includes('book') || t.includes('library')) return FiBookOpen
  if (t.includes('restaurant') || t.includes('food') || t.includes('market')) return MdFastfood
  if (t.includes('shop') || t.includes('mall')) return MdShoppingBag
  if (t.includes('art') || t.includes('gallery') || t.includes('museum')) return FiHeart
  if (t.includes('roof')) return MdRoofing
  if (t.includes('music')) return FiMusic
  return FiMapPin
}

function getTransportIcon(mode: string) {
  const m = (mode || '').toLowerCase()
  if (m.includes('walk')) return IoMdWalk
  if (m.includes('driv') || m.includes('car') || m.includes('taxi')) return MdDirectionsCar
  if (m.includes('bik') || m.includes('cycl')) return MdDirectionsBike
  return IoMdWalk
}

function getVibeColor(vibe: string): string {
  const v = (vibe || '').toLowerCase()
  if (v.includes('chill') || v.includes('low')) return 'bg-sky-100 text-sky-700 border-sky-200'
  if (v.includes('energetic') || v.includes('lively')) return 'bg-orange-100 text-orange-700 border-orange-200'
  if (v.includes('romantic') || v.includes('intimate')) return 'bg-rose-100 text-rose-700 border-rose-200'
  if (v.includes('artsy') || v.includes('creative')) return 'bg-violet-100 text-violet-700 border-violet-200'
  return 'bg-amber-100 text-amber-700 border-amber-200'
}

function getSpotGradient(type: string): string {
  const t = (type || '').toLowerCase()
  if (t.includes('cafe') || t.includes('coffee')) return 'from-amber-400 via-orange-400 to-yellow-300'
  if (t.includes('bar') || t.includes('club') || t.includes('night')) return 'from-indigo-500 via-purple-500 to-pink-400'
  if (t.includes('park') || t.includes('garden')) return 'from-emerald-400 via-green-400 to-teal-300'
  if (t.includes('view') || t.includes('scenic')) return 'from-orange-400 via-rose-400 to-amber-300'
  if (t.includes('book')) return 'from-stone-400 via-amber-400 to-yellow-300'
  if (t.includes('restaurant') || t.includes('food') || t.includes('market')) return 'from-red-400 via-orange-400 to-yellow-300'
  return 'from-slate-400 via-blue-400 to-indigo-300'
}

function renderStars(rating: number) {
  const stars = Math.round(rating ?? 0)
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <FiStar
          key={s}
          className={`w-3 h-3 ${s <= stars ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
        />
      ))}
      <span className="ml-1 text-xs font-medium" style={{ color: 'hsl(20 40% 10%)' }}>{rating?.toFixed?.(1) ?? '-'}</span>
    </span>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

// ─── ErrorBoundary ───
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sub-Components ───

function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = (step / total) * 100
  return (
    <div className="w-full max-w-md mx-auto mb-6">
      <div className="flex items-center justify-between mb-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-1.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${s <= step ? 'text-white shadow-lg' : 'bg-muted text-muted-foreground'}`} style={s <= step ? { background: 'hsl(24 95% 53%)' } : undefined}>
              {s === 1 ? <FiMapPin className="w-4 h-4" /> : s === 2 ? <FiHeart className="w-4 h-4" /> : <FiDollarSign className="w-4 h-4" />}
            </div>
            {s < 3 && <div className={`hidden sm:block w-16 h-0.5 transition-all duration-500 ${s < step ? 'bg-primary' : 'bg-muted'}`} style={s < step ? { background: 'hsl(24 95% 53%)' } : undefined} />}
          </div>
        ))}
      </div>
      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, hsl(24 95% 53%), hsl(12 80% 50%))' }} />
      </div>
    </div>
  )
}

function SpotCard({ spot, onClick, compact }: { spot: Spot; onClick: () => void; compact?: boolean }) {
  const Icon = getSpotIcon(spot.type)
  const gradient = getSpotGradient(spot.type)

  if (compact) {
    return (
      <div onClick={onClick} className="flex-shrink-0 w-64 cursor-pointer group">
        <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1" style={{ background: 'hsl(30 40% 96% / 0.8)', backdropFilter: 'blur(16px)', borderRadius: '0.875rem' }}>
          <div className={`h-28 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
            <Icon className="w-10 h-10 text-white/90" />
            <div className="absolute top-2 right-2">
              <Badge className="text-xs font-medium border" style={{ background: 'rgba(255,255,255,0.9)', color: 'hsl(20 40% 10%)' }}>{spot.priceRange}</Badge>
            </div>
          </div>
          <CardContent className="p-3">
            <h4 className="font-bold text-sm truncate" style={{ color: 'hsl(20 40% 10%)' }}>{spot.name}</h4>
            <p className="text-xs mt-0.5 truncate" style={{ color: 'hsl(20 10% 45%)' }}>{spot.tagline}</p>
            <div className="flex items-center gap-2 mt-2">
              {renderStars(spot.rating)}
              <Badge className={`text-xs px-1.5 py-0 border ${getVibeColor(spot.vibe)}`}>{spot.vibe}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}

function SpotDetailModal({ spot, onClose }: { spot: Spot; onClose: () => void }) {
  const Icon = getSpotIcon(spot.type)
  const gradient = getSpotGradient(spot.type)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl" style={{ background: 'hsl(30 40% 98%)' }} onClick={(e) => e.stopPropagation()}>
        <div className={`h-40 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
          <Icon className="w-16 h-16 text-white/80" />
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors">
            <FiX className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-3 flex gap-2">
            <Badge className="text-xs font-semibold" style={{ background: 'rgba(255,255,255,0.9)', color: 'hsl(20 40% 10%)' }}>{spot.type}</Badge>
            <Badge className="text-xs font-semibold" style={{ background: 'rgba(255,255,255,0.9)', color: 'hsl(20 40% 10%)' }}>{spot.priceRange}</Badge>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'hsl(20 40% 10%)' }}>{spot.name}</h2>
            <p className="text-sm italic mt-0.5" style={{ color: 'hsl(24 95% 53%)' }}>{spot.tagline}</p>
          </div>
          <div className="flex items-center gap-3">
            {renderStars(spot.rating)}
            <Badge className={`text-xs border ${getVibeColor(spot.vibe)}`}>{spot.vibe}</Badge>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'hsl(20 10% 35%)' }}>{spot.description}</p>
          <Separator />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <FiMapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'hsl(24 95% 53%)' }} />
              <span style={{ color: 'hsl(20 10% 35%)' }}>{spot.address}</span>
            </div>
            <div className="flex items-start gap-2">
              <FiClock className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'hsl(24 95% 53%)' }} />
              <span style={{ color: 'hsl(20 10% 35%)' }}>{spot.hours}</span>
            </div>
            <div className="flex items-start gap-2">
              <FiNavigation className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'hsl(24 95% 53%)' }} />
              <span style={{ color: 'hsl(20 10% 35%)' }}>{spot.estimatedTime}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'hsl(30 40% 94%)' }}>
            <div className="flex items-center gap-2 mb-1">
              <HiSparkles className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
              <span className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Local Tip</span>
            </div>
            <p className="text-sm" style={{ color: 'hsl(20 10% 35%)' }}>{spot.tips}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function MapView({ spots, onSpotClick }: { spots: Spot[]; onSpotClick: (spot: Spot) => void }) {
  const safeSpots = Array.isArray(spots) ? spots : []
  if (safeSpots.length === 0) return null

  return (
    <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(30 50% 95%), hsl(40 40% 93%), hsl(20 35% 95%))' }}>
      {/* Grid lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <React.Fragment key={`grid-${i}`}>
            <line x1={`${(i + 1) * 11}%`} y1="0" x2={`${(i + 1) * 11}%`} y2="100%" stroke="hsl(24 50% 60%)" strokeWidth="0.5" />
            <line x1="0" y1={`${(i + 1) * 12.5}%`} x2="100%" y2={`${(i + 1) * 12.5}%`} stroke="hsl(24 50% 60%)" strokeWidth="0.5" />
          </React.Fragment>
        ))}
      </svg>
      {/* Decorative paths */}
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <path d="M 10% 80% Q 30% 50% 50% 60% T 90% 30%" stroke="hsl(24 70% 55%)" strokeWidth="2" fill="none" strokeDasharray="6,4" />
        <path d="M 5% 20% Q 25% 40% 45% 30% T 85% 70%" stroke="hsl(12 60% 55%)" strokeWidth="1.5" fill="none" strokeDasharray="4,3" />
      </svg>
      {/* Spot pins */}
      {safeSpots.map((spot, idx) => {
        const Icon = getSpotIcon(spot.type)
        const positions = [
          { top: '20%', left: '15%' },
          { top: '55%', left: '75%' },
          { top: '35%', left: '45%' },
          { top: '70%', left: '25%' },
          { top: '15%', left: '70%' },
          { top: '60%', left: '50%' },
          { top: '40%', left: '85%' },
          { top: '80%', left: '55%' },
        ]
        const pos = positions[idx % positions.length]
        return (
          <button key={spot.name || idx} onClick={() => onSpotClick(spot)} className="absolute group z-10 transition-transform duration-200 hover:scale-110" style={{ top: pos.top, left: pos.left, transform: 'translate(-50%, -50%)' }}>
            <div className="relative">
              <div className="w-10 h-10 rounded-full shadow-lg flex items-center justify-center border-2 border-white" style={{ background: 'hsl(24 95% 53%)' }}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r-2 border-b-2 border-white" style={{ background: 'hsl(24 95% 53%)' }} />
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 -bottom-8 whitespace-nowrap px-2 py-0.5 rounded-md text-xs font-semibold shadow-md opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'hsl(20 40% 10%)', color: 'white' }}>{spot.name}</div>
          </button>
        )
      })}
      {/* Legend */}
      <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', color: 'hsl(20 10% 45%)' }}>
        <FiMap className="w-3 h-3" />
        <span>{safeSpots.length} spots</span>
      </div>
    </div>
  )
}

function ItineraryView({ itinerary, spots, onBack }: { itinerary: VibeCuratorResponse['itinerary']; spots: Spot[]; onBack: () => void }) {
  const stops = Array.isArray(itinerary?.stops) ? itinerary.stops : []
  const safeSpots = Array.isArray(spots) ? spots : []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80" style={{ color: 'hsl(24 95% 53%)' }}>
          <FiArrowLeft className="w-4 h-4" /> Back to spots
        </button>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'hsl(20 10% 45%)' }}>
          {itinerary?.totalDuration && (
            <span className="flex items-center gap-1"><FiClock className="w-3.5 h-3.5" /> {itinerary.totalDuration}</span>
          )}
          {itinerary?.totalDistance && (
            <span className="flex items-center gap-1"><FiNavigation className="w-3.5 h-3.5" /> {itinerary.totalDistance}</span>
          )}
        </div>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-5 top-6 bottom-6 w-0.5 border-l-2 border-dashed" style={{ borderColor: 'hsl(24 95% 53% / 0.3)' }} />

        <div className="space-y-1">
          {stops.map((stop, idx) => {
            const spotData = safeSpots.find((s) => s.name === stop.spotName)
            const Icon = spotData ? getSpotIcon(spotData.type) : FiMapPin
            const TransportIcon = getTransportIcon(stop.transportMode)
            const isLast = idx === stops.length - 1

            return (
              <React.Fragment key={stop.spotName || idx}>
                <div className="relative flex items-start gap-3 pl-1">
                  <div className="w-10 h-10 rounded-full shadow-md flex items-center justify-center flex-shrink-0 z-10 border-2 border-white" style={{ background: 'hsl(24 95% 53%)' }}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <Card className="flex-1 border-0 shadow-sm" style={{ background: 'hsl(30 40% 96% / 0.85)', backdropFilter: 'blur(12px)', borderRadius: '0.875rem' }}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>{stop.spotName}</h4>
                        <Badge className="text-xs font-medium" style={{ background: 'hsl(24 95% 53% / 0.12)', color: 'hsl(24 95% 40%)' }}>{stop.arrivalTime}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: 'hsl(20 10% 45%)' }}>
                        <span className="flex items-center gap-1"><FiClock className="w-3 h-3" /> {stop.duration}</span>
                        {spotData && <Badge className={`text-xs px-1.5 py-0 border ${getVibeColor(spotData.vibe)}`}>{spotData.vibe}</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                </div>
                {!isLast && stop.travelToNext && stop.travelToNext !== '-' && (
                  <div className="flex items-center gap-2 pl-12 py-1">
                    <TransportIcon className="w-4 h-4" style={{ color: 'hsl(20 10% 55%)' }} />
                    <span className="text-xs" style={{ color: 'hsl(20 10% 55%)' }}>{stop.travelToNext} {stop.travelDistance && stop.travelDistance !== '-' ? `(${stop.travelDistance})` : ''}</span>
                  </div>
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function TripMode({ itinerary, spots, onBack }: { itinerary: VibeCuratorResponse['itinerary']; spots: Spot[]; onBack: () => void }) {
  const [currentStopIdx, setCurrentStopIdx] = useState(0)
  const stops = Array.isArray(itinerary?.stops) ? itinerary.stops : []
  const safeSpots = Array.isArray(spots) ? spots : []

  if (stops.length === 0) return null

  const currentStop = stops[currentStopIdx]
  const spotData = safeSpots.find((s) => s.name === currentStop?.spotName)
  const Icon = spotData ? getSpotIcon(spotData.type) : FiMapPin
  const gradient = spotData ? getSpotGradient(spotData.type) : 'from-gray-400 to-gray-500'
  const isLast = currentStopIdx === stops.length - 1
  const nextStop = !isLast ? stops[currentStopIdx + 1] : null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80" style={{ color: 'hsl(24 95% 53%)' }}>
          <FiArrowLeft className="w-4 h-4" /> Exit Trip
        </button>
        <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: 'hsl(24 95% 53% / 0.12)', color: 'hsl(24 95% 40%)' }}>
          Stop {currentStopIdx + 1} of {stops.length}
        </span>
      </div>

      {/* Progress */}
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'hsl(30 20% 88%)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((currentStopIdx + 1) / stops.length) * 100}%`, background: 'linear-gradient(90deg, hsl(24 95% 53%), hsl(12 80% 50%))' }} />
      </div>

      {/* Current spot hero */}
      <Card className="border-0 shadow-lg overflow-hidden" style={{ borderRadius: '1rem' }}>
        <div className={`h-36 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
          <Icon className="w-16 h-16 text-white/80" />
          <div className="absolute bottom-3 left-3">
            <Badge className="text-sm font-semibold px-3 py-1" style={{ background: 'rgba(255,255,255,0.9)', color: 'hsl(20 40% 10%)' }}>{currentStop?.arrivalTime}</Badge>
          </div>
        </div>
        <CardContent className="p-5">
          <h3 className="text-lg font-bold" style={{ color: 'hsl(20 40% 10%)' }}>{currentStop?.spotName}</h3>
          {spotData && (
            <>
              <p className="text-sm italic mt-1" style={{ color: 'hsl(24 95% 53%)' }}>{spotData.tagline}</p>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: 'hsl(20 10% 35%)' }}>{spotData.description}</p>
              <div className="flex items-center gap-3 mt-3">
                {renderStars(spotData.rating)}
                <Badge className={`text-xs border ${getVibeColor(spotData.vibe)}`}>{spotData.vibe}</Badge>
                <Badge className="text-xs" style={{ background: 'hsl(30 20% 92%)', color: 'hsl(20 10% 45%)' }}>{spotData.priceRange}</Badge>
              </div>
              <div className="mt-3 p-2.5 rounded-lg" style={{ background: 'hsl(30 40% 94%)' }}>
                <div className="flex items-center gap-1.5 text-xs font-semibold mb-1" style={{ color: 'hsl(24 95% 53%)' }}>
                  <HiSparkles className="w-3.5 h-3.5" /> Tip
                </div>
                <p className="text-xs" style={{ color: 'hsl(20 10% 35%)' }}>{spotData.tips}</p>
              </div>
            </>
          )}
          <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: 'hsl(20 10% 45%)' }}>
            <FiClock className="w-3.5 h-3.5" /> <span>Spend {currentStop?.duration} here</span>
          </div>
        </CardContent>
      </Card>

      {/* Proximity nudge */}
      {nextStop && (
        <div className="p-3 rounded-xl flex items-center gap-3" style={{ background: 'hsl(24 95% 53% / 0.08)', border: '1px solid hsl(24 95% 53% / 0.2)' }}>
          <FiNavigation className="w-5 h-5 flex-shrink-0" style={{ color: 'hsl(24 95% 53%)' }} />
          <div className="flex-1">
            <p className="text-xs font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Next: {nextStop.spotName}</p>
            <p className="text-xs" style={{ color: 'hsl(20 10% 45%)' }}>{currentStop?.travelToNext} {currentStop?.travelDistance && currentStop.travelDistance !== '-' ? `(${currentStop.travelDistance})` : ''}</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        <Button onClick={() => setCurrentStopIdx((p) => Math.max(0, p - 1))} disabled={currentStopIdx === 0} className="flex-1 h-11 rounded-xl" variant="outline">
          <FiChevronLeft className="w-4 h-4 mr-1" /> Previous
        </Button>
        {isLast ? (
          <Button onClick={onBack} className="flex-1 h-11 rounded-xl text-white font-semibold" style={{ background: 'hsl(24 95% 53%)' }}>
            <GiPartyPopper className="w-4 h-4 mr-1" /> Done
          </Button>
        ) : (
          <Button onClick={() => setCurrentStopIdx((p) => Math.min(stops.length - 1, p + 1))} className="flex-1 h-11 rounded-xl text-white font-semibold" style={{ background: 'hsl(24 95% 53%)' }}>
            Next Stop <FiChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  )
}

function ChatPanel({ onClose, onUpdateSpots }: { onClose: () => void; onUpdateSpots: (data: VibeCuratorResponse) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = useCallback(async () => {
    if (!input.trim() || sending) return
    const userMsg = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setSending(true)

    try {
      const msg = JSON.stringify({ followUp: userMsg })
      const result = await callAIAgent(msg, AGENT_ID)
      if (result.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          const reply = parsed.vibeMessage || 'Updated your spots!'
          setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
          if (Array.isArray(parsed.spots) && parsed.spots.length > 0) {
            onUpdateSpots(parsed)
          }
        } else {
          const text = result?.response?.message || result?.response?.result?.text || 'Got it, but I could not parse the response.'
          setMessages((prev) => [...prev, { role: 'assistant', content: typeof text === 'string' ? text : 'Got it!' }])
        }
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: result?.error || 'Something went wrong. Try again?' }])
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Network error. Try again?' }])
    }
    setSending(false)
  }, [input, sending, onUpdateSpots])

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col" style={{ height: '55vh', background: 'hsl(30 40% 98%)', borderTopLeftRadius: '1.25rem', borderTopRightRadius: '1.25rem', boxShadow: '0 -4px 30px rgba(0,0,0,0.12)' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'hsl(30 20% 88%)' }}>
        <div className="flex items-center gap-2">
          <FiMessageCircle className="w-5 h-5" style={{ color: 'hsl(24 95% 53%)' }} />
          <span className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>Chat with Vibe Curator</span>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-muted transition-colors">
          <FiX className="w-4 h-4" style={{ color: 'hsl(20 10% 45%)' }} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <FiMessageCircle className="w-10 h-10 mx-auto mb-2" style={{ color: 'hsl(30 20% 80%)' }} />
            <p className="text-sm" style={{ color: 'hsl(20 10% 45%)' }}>Ask me to refine your spots</p>
            <p className="text-xs mt-1" style={{ color: 'hsl(20 10% 60%)' }}>Try: "show me something quieter" or "add more food options"</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${msg.role === 'user' ? 'text-white' : ''}`} style={msg.role === 'user' ? { background: 'hsl(24 95% 53%)', borderBottomRightRadius: '4px' } : { background: 'hsl(30 40% 93%)', color: 'hsl(20 40% 10%)', borderBottomLeftRadius: '4px' }}>
              {renderMarkdown(msg.content)}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl flex gap-1" style={{ background: 'hsl(30 40% 93%)', borderBottomLeftRadius: '4px' }}>
              <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(24 95% 53%)', animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(24 95% 53%)', animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(24 95% 53%)', animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t" style={{ borderColor: 'hsl(30 20% 88%)' }}>
        <div className="flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }} placeholder="Refine your vibes..." className="flex-1 h-10 rounded-xl text-sm" style={{ background: 'hsl(30 40% 94%)', borderColor: 'hsl(30 20% 85%)' }} disabled={sending} />
          <Button onClick={handleSend} disabled={!input.trim() || sending} className="h-10 w-10 rounded-xl flex items-center justify-center p-0" style={{ background: 'hsl(24 95% 53%)' }}>
            <FiSend className="w-4 h-4 text-white" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function AgentInfoBar({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs" style={{ background: 'hsl(30 40% 94% / 0.8)', backdropFilter: 'blur(8px)' }}>
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId ? 'animate-pulse' : ''}`} style={{ background: activeAgentId ? 'hsl(142 76% 45%)' : 'hsl(30 20% 75%)' }} />
      <span className="font-medium" style={{ color: 'hsl(20 40% 10%)' }}>Vibe Curator Agent</span>
      <span style={{ color: 'hsl(20 10% 55%)' }}>{activeAgentId ? 'Processing...' : 'Ready'}</span>
    </div>
  )
}

// ─── Main Page ───
export default function Page() {
  // Navigation
  const [screen, setScreen] = useState<'welcome' | 'mood' | 'budget' | 'loading' | 'results'>('welcome')
  const [resultView, setResultView] = useState<'map' | 'itinerary' | 'trip'>('map')

  // Form state
  const [city, setCity] = useState('')
  const [occasion, setOccasion] = useState('')
  const [mood, setMood] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const [budget, setBudget] = useState('')
  const [ageGroup, setAgeGroup] = useState('')

  // Data state
  const [responseData, setResponseData] = useState<VibeCuratorResponse | null>(null)
  const [error, setError] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // UI state
  const [sampleData, setSampleData] = useState(false)
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  // Derived data
  const displayData = sampleData && !responseData ? SAMPLE_DATA : responseData
  const spots = Array.isArray(displayData?.spots) ? displayData.spots : []
  const itinerary = displayData?.itinerary ?? { stops: [], totalDuration: '', totalDistance: '' }
  const vibeMessage = displayData?.vibeMessage ?? ''

  // Sample data toggle handler
  useEffect(() => {
    if (sampleData && !responseData && screen === 'welcome') {
      setCity('Brooklyn, NY')
      setOccasion('Just Escaping Life')
    }
  }, [sampleData, responseData, screen])

  // Auto-fill for sample data
  useEffect(() => {
    if (sampleData && !responseData) {
      if (screen === 'mood') {
        setMood('Low-key Vibes')
        setInterests(['Coffee', 'Bookstores', 'Viewpoints', 'Street Food'])
      }
      if (screen === 'budget') {
        setBudget('$$')
        setAgeGroup('20s')
      }
    }
  }, [sampleData, responseData, screen])

  const handleSubmit = useCallback(async () => {
    if (sampleData && !responseData) {
      // In sample mode, just show results directly
      setScreen('results')
      return
    }

    setScreen('loading')
    setError('')
    setActiveAgentId(AGENT_ID)

    try {
      const message = JSON.stringify({
        city: city,
        occasion: occasion,
        mood: mood,
        interests: interests,
        budget: budget,
        ageGroup: ageGroup,
      })

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const parsed = parseAgentResponse(result)
        if (parsed && Array.isArray(parsed.spots) && parsed.spots.length > 0) {
          setResponseData(parsed)
          setScreen('results')
          setShowConfetti(true)
          setTimeout(() => setShowConfetti(false), 3000)
        } else {
          setError('No spots found for your preferences. Try adjusting your vibes.')
          setScreen('results')
        }
      } else {
        setError(result?.error || 'Something went wrong. Please try again.')
        setScreen('results')
      }
    } catch {
      setError('Network error. Please check your connection.')
      setScreen('results')
    }
    setActiveAgentId(null)
  }, [city, occasion, mood, interests, budget, ageGroup, sampleData, responseData])

  const handleRetry = useCallback(() => {
    setError('')
    setScreen('budget')
  }, [])

  const handleBack = useCallback(() => {
    if (screen === 'mood') setScreen('welcome')
    else if (screen === 'budget') setScreen('mood')
    else if (screen === 'results') {
      if (resultView !== 'map') {
        setResultView('map')
      } else {
        setScreen('budget')
      }
    }
  }, [screen, resultView])

  const handleReset = useCallback(() => {
    setScreen('welcome')
    setResultView('map')
    setCity('')
    setOccasion('')
    setMood('')
    setInterests([])
    setBudget('')
    setAgeGroup('')
    setResponseData(null)
    setError('')
    setSelectedSpot(null)
    setChatOpen(false)
  }, [])

  const toggleInterest = useCallback((interest: string) => {
    setInterests((prev) => prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest])
  }, [])

  const handleUpdateFromChat = useCallback((data: VibeCuratorResponse) => {
    setResponseData(data)
    setResultView('map')
  }, [])

  // ─── SCREEN: Welcome ───
  function WelcomeScreen() {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
        <div className="w-full max-w-lg mx-auto space-y-8">
          {/* Hero */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}>
              <FiCompass className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight" style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.02em' }}>
              Where are we chilling today?
            </h1>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'hsl(20 10% 45%)' }}>
              Tell us your city, your vibe, and we will curate the perfect day out.
            </p>
          </div>

          {/* City Input */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Your City</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter your city..."
              className="h-12 rounded-xl text-base font-medium px-4"
              style={{ background: 'hsl(30 40% 96%)', borderColor: 'hsl(30 20% 85%)', color: 'hsl(20 40% 10%)' }}
            />
          </div>

          {/* Occasion Carousel */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>What is the occasion?</Label>
            <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
              {OCCASIONS.map((occ) => {
                const isSelected = occasion === occ.label
                const OccIcon = occ.icon
                return (
                  <button
                    key={occ.label}
                    onClick={() => setOccasion(occ.label)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full flex-shrink-0 text-sm font-semibold transition-all duration-300 border-2 ${isSelected ? 'shadow-lg scale-105' : 'shadow-sm hover:shadow-md hover:scale-102'}`}
                    style={isSelected
                      ? { background: 'hsl(24 95% 53%)', color: 'white', borderColor: 'hsl(24 95% 53%)' }
                      : { background: 'hsl(30 40% 96% / 0.8)', color: 'hsl(20 40% 10%)', borderColor: 'hsl(30 20% 88%)', backdropFilter: 'blur(8px)' }
                    }
                  >
                    <OccIcon className="w-4 h-4" />
                    {occ.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* CTA */}
          <Button
            onClick={() => setScreen('mood')}
            disabled={!city.trim() || !occasion}
            className="w-full h-13 rounded-xl text-base font-bold shadow-lg transition-all duration-300 disabled:opacity-40 hover:shadow-xl hover:-translate-y-0.5 animate-bounce"
            style={city.trim() && occasion ? { background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' } : undefined}
          >
            Let us Go <FiArrowRight className="w-5 h-5 ml-2 inline" />
          </Button>
        </div>
      </div>
    )
  }

  // ─── SCREEN: Mood + Interests ───
  function MoodScreen() {
    return (
      <div className="flex flex-col min-h-screen px-4 py-6">
        <div className="w-full max-w-lg mx-auto space-y-6 flex-1">
          <ProgressBar step={2} total={3} />

          <div className="text-center">
            <h2 className="text-2xl font-extrabold" style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.02em' }}>What is the vibe?</h2>
            <p className="text-sm mt-1" style={{ color: 'hsl(20 10% 45%)' }}>Pick a mood, choose your interests</p>
          </div>

          {/* Mood Grid */}
          <div className="grid grid-cols-2 gap-3">
            {MOODS.map((m) => {
              const isSelected = mood === m.label
              const MoodIcon = m.icon
              return (
                <button
                  key={m.label}
                  onClick={() => setMood(m.label)}
                  className={`relative p-4 rounded-xl text-left transition-all duration-300 border-2 ${isSelected ? 'shadow-lg scale-[1.03]' : 'shadow-sm hover:shadow-md'}`}
                  style={isSelected
                    ? { background: 'hsl(30 40% 96% / 0.95)', borderColor: 'hsl(24 95% 53%)', backdropFilter: 'blur(16px)' }
                    : { background: 'hsl(30 40% 96% / 0.75)', borderColor: 'hsl(30 20% 88%)', backdropFilter: 'blur(16px)' }
                  }
                >
                  <MoodIcon className="w-7 h-7 mb-2" style={{ color: isSelected ? 'hsl(24 95% 53%)' : 'hsl(20 10% 45%)' }} />
                  <div className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>{m.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'hsl(20 10% 55%)' }}>{m.desc}</div>
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'hsl(24 95% 53%)' }}>
                      <FiChevronRight className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {/* Interest Chips */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Pick your interests</Label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((int) => {
                const isSelected = interests.includes(int)
                return (
                  <button
                    key={int}
                    onClick={() => toggleInterest(int)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${isSelected ? 'shadow-md' : 'hover:shadow-sm'}`}
                    style={isSelected
                      ? { background: 'hsl(24 95% 53%)', color: 'white', borderColor: 'hsl(24 95% 53%)' }
                      : { background: 'hsl(30 40% 96%)', color: 'hsl(20 40% 10%)', borderColor: 'hsl(30 20% 88%)' }
                    }
                  >
                    {int}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleBack} variant="outline" className="flex-1 h-12 rounded-xl font-semibold">
              <FiArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button
              onClick={() => setScreen('budget')}
              disabled={!mood}
              className="flex-1 h-12 rounded-xl font-bold shadow-lg transition-all disabled:opacity-40 hover:shadow-xl"
              style={mood ? { background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' } : undefined}
            >
              Next <FiArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ─── SCREEN: Budget + Age ───
  function BudgetScreen() {
    return (
      <div className="flex flex-col min-h-screen px-4 py-6">
        <div className="w-full max-w-lg mx-auto space-y-6 flex-1">
          <ProgressBar step={3} total={3} />

          <div className="text-center">
            <h2 className="text-2xl font-extrabold" style={{ color: 'hsl(20 40% 10%)', letterSpacing: '-0.02em' }}>Set the budget vibe</h2>
            <p className="text-sm mt-1" style={{ color: 'hsl(20 10% 45%)' }}>How much are we spending today?</p>
          </div>

          {/* Budget Cards */}
          <div className="space-y-3">
            {BUDGETS.map((b) => {
              const isSelected = budget === b.value
              const BudgetIcon = b.icon
              return (
                <button
                  key={b.value}
                  onClick={() => setBudget(b.value)}
                  className={`w-full p-4 rounded-xl flex items-center gap-4 transition-all duration-300 border-2 ${isSelected ? 'shadow-lg scale-[1.02]' : 'shadow-sm hover:shadow-md'}`}
                  style={isSelected
                    ? { background: 'hsl(30 40% 96% / 0.95)', borderColor: 'hsl(24 95% 53%)', backdropFilter: 'blur(16px)' }
                    : { background: 'hsl(30 40% 96% / 0.75)', borderColor: 'hsl(30 20% 88%)', backdropFilter: 'blur(16px)' }
                  }
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: isSelected ? 'hsl(24 95% 53% / 0.12)' : 'hsl(30 20% 90%)' }}>
                    <BudgetIcon className="w-6 h-6" style={{ color: isSelected ? 'hsl(24 95% 53%)' : 'hsl(20 10% 45%)' }} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>{b.label}</div>
                    <div className="text-lg font-extrabold mt-0.5" style={{ color: isSelected ? 'hsl(24 95% 53%)' : 'hsl(20 10% 45%)' }}>{b.value}</div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'hsl(24 95% 53%)' }}>
                      <FiChevronRight className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {/* Age Selector */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Age group</Label>
            <div className="flex gap-2">
              {AGES.map((age) => {
                const isSelected = ageGroup === age
                return (
                  <button
                    key={age}
                    onClick={() => setAgeGroup(age)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${isSelected ? 'shadow-md' : 'hover:shadow-sm'}`}
                    style={isSelected
                      ? { background: 'hsl(24 95% 53%)', color: 'white', borderColor: 'hsl(24 95% 53%)' }
                      : { background: 'hsl(30 40% 96%)', color: 'hsl(20 40% 10%)', borderColor: 'hsl(30 20% 88%)' }
                    }
                  >
                    {age}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleBack} variant="outline" className="flex-1 h-12 rounded-xl font-semibold">
              <FiArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!budget || !ageGroup}
              className="flex-1 h-12 rounded-xl font-bold shadow-lg transition-all disabled:opacity-40 hover:shadow-xl"
              style={budget && ageGroup ? { background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' } : undefined}
            >
              <HiSparkles className="w-4 h-4 mr-2" /> Lock This Plan
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ─── SCREEN: Loading ───
  function LoadingScreen() {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center space-y-6">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ background: 'hsl(24 95% 53%)' }} />
            <div className="absolute inset-2 rounded-full animate-pulse" style={{ background: 'hsl(24 95% 53% / 0.15)' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <FiSearch className="w-9 h-9 animate-spin" style={{ color: 'hsl(24 95% 53%)', animationDuration: '3s' }} />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-extrabold" style={{ color: 'hsl(20 40% 10%)' }}>Asking locals...</h2>
            <p className="text-sm mt-1" style={{ color: 'hsl(20 10% 45%)' }}>Please wait while we curate your perfect day</p>
          </div>
          <div className="flex justify-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full animate-bounce" style={{ background: 'hsl(24 95% 53%)', animationDelay: `${i * 200}ms` }} />
            ))}
          </div>
          <AgentInfoBar activeAgentId={AGENT_ID} />
        </div>
      </div>
    )
  }

  // ─── SCREEN: Results ───
  function ResultsScreen() {
    // Error state
    if (error && spots.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <div className="text-center space-y-4 max-w-sm">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'hsl(12 80% 50% / 0.1)' }}>
              <FiRefreshCw className="w-8 h-8" style={{ color: 'hsl(12 80% 50%)' }} />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'hsl(20 40% 10%)' }}>Oops, the vibe machine broke</h2>
            <p className="text-sm" style={{ color: 'hsl(20 10% 45%)' }}>{error}</p>
            <Button onClick={handleRetry} className="h-11 px-8 rounded-xl font-bold" style={{ background: 'hsl(24 95% 53%)', color: 'white' }}>
              <FiRefreshCw className="w-4 h-4 mr-2" /> Tap to Retry
            </Button>
            <Button onClick={handleReset} variant="ghost" className="text-sm">
              Start Over
            </Button>
          </div>
        </div>
      )
    }

    // Empty state
    if (spots.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <div className="text-center space-y-4 max-w-sm">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'hsl(30 20% 90%)' }}>
              <BsMoonStars className="w-8 h-8" style={{ color: 'hsl(20 10% 55%)' }} />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'hsl(20 40% 10%)' }}>No spots found?</h2>
            <p className="text-sm" style={{ color: 'hsl(20 10% 45%)' }}>City currently in sleep mode. Try widening your vibes.</p>
            <Button onClick={handleReset} className="h-11 px-8 rounded-xl font-bold" style={{ background: 'hsl(24 95% 53%)', color: 'white' }}>
              Try Different Vibes
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="min-h-screen pb-24">
        {/* Header */}
        <div className="sticky top-0 z-30 px-4 py-3" style={{ background: 'hsl(30 40% 98% / 0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid hsl(30 20% 88% / 0.5)' }}>
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={handleReset} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors" style={{ color: 'hsl(20 40% 10%)' }}>
                <FiArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>ChillMap</h2>
                <p className="text-xs" style={{ color: 'hsl(20 10% 55%)' }}>{city} - {occasion}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="text-xs font-medium" style={{ background: 'hsl(24 95% 53% / 0.12)', color: 'hsl(24 95% 40%)' }}>
                {spots.length} spots
              </Badge>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
          {/* Vibe Message */}
          {vibeMessage && (
            <div className="p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53% / 0.08), hsl(12 80% 50% / 0.06))', border: '1px solid hsl(24 95% 53% / 0.15)' }}>
              <div className="flex items-start gap-2">
                <HiSparkles className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'hsl(24 95% 53%)' }} />
                <p className="text-sm leading-relaxed" style={{ color: 'hsl(20 40% 10%)' }}>{vibeMessage}</p>
              </div>
            </div>
          )}

          {/* View tabs */}
          {resultView !== 'trip' && (
            <div className="flex gap-2">
              <button
                onClick={() => setResultView('map')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${resultView === 'map' ? 'shadow-md' : 'hover:shadow-sm'}`}
                style={resultView === 'map'
                  ? { background: 'hsl(24 95% 53%)', color: 'white' }
                  : { background: 'hsl(30 40% 94%)', color: 'hsl(20 40% 10%)' }
                }
              >
                <FiMap className="w-4 h-4" /> Spots
              </button>
              <button
                onClick={() => setResultView('itinerary')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${resultView === 'itinerary' ? 'shadow-md' : 'hover:shadow-sm'}`}
                style={resultView === 'itinerary'
                  ? { background: 'hsl(24 95% 53%)', color: 'white' }
                  : { background: 'hsl(30 40% 94%)', color: 'hsl(20 40% 10%)' }
                }
              >
                <FiNavigation className="w-4 h-4" /> Route
              </button>
            </div>
          )}

          {/* Map View */}
          {resultView === 'map' && (
            <div className="space-y-4">
              <MapView spots={spots} onSpotClick={setSelectedSpot} />

              {/* Scrollable cards */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>Your spots</h3>
                <div className="flex gap-3 overflow-x-auto pb-3 -mx-1 px-1 scrollbar-hide">
                  {spots.map((spot, idx) => (
                    <SpotCard key={spot.name || idx} spot={spot} onClick={() => setSelectedSpot(spot)} compact />
                  ))}
                </div>
              </div>

              {/* Build Route CTA */}
              <Button
                onClick={() => setResultView('itinerary')}
                className="w-full h-12 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' }}
              >
                <FiNavigation className="w-4 h-4 mr-2" /> Build My Route
              </Button>
            </div>
          )}

          {/* Itinerary View */}
          {resultView === 'itinerary' && (
            <div className="space-y-4">
              <ItineraryView
                itinerary={itinerary}
                spots={spots}
                onBack={() => setResultView('map')}
              />
              <Button
                onClick={() => setResultView('trip')}
                className="w-full h-12 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' }}
              >
                <FiCompass className="w-4 h-4 mr-2" /> Start Chill Route
              </Button>
            </div>
          )}

          {/* Trip Mode */}
          {resultView === 'trip' && (
            <TripMode
              itinerary={itinerary}
              spots={spots}
              onBack={() => setResultView('itinerary')}
            />
          )}

          {/* Agent Info */}
          <div className="pt-4">
            <AgentInfoBar activeAgentId={activeAgentId} />
          </div>
        </div>

        {/* Chat FAB */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all hover:scale-110 hover:shadow-2xl"
            style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
          >
            <FiMessageCircle className="w-6 h-6 text-white" />
          </button>
        )}

        {/* Chat Panel */}
        {chatOpen && (
          <ChatPanel onClose={() => setChatOpen(false)} onUpdateSpots={handleUpdateFromChat} />
        )}

        {/* Spot Detail Modal */}
        {selectedSpot && (
          <SpotDetailModal spot={selectedSpot} onClose={() => setSelectedSpot(null)} />
        )}

        {/* Confetti overlay */}
        {showConfetti && (
          <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => {
              const colors = ['hsl(24 95% 53%)', 'hsl(12 80% 50%)', 'hsl(40 90% 55%)', 'hsl(200 80% 55%)', 'hsl(142 76% 45%)']
              const color = colors[i % colors.length]
              const left = `${Math.floor((i * 37 + 13) % 100)}%`
              const delay = `${(i * 0.08).toFixed(2)}s`
              const size = i % 3 === 0 ? 'w-3 h-3' : i % 3 === 1 ? 'w-2 h-2' : 'w-2.5 h-2.5'
              const shape = i % 2 === 0 ? 'rounded-full' : 'rounded-sm'
              return (
                <span
                  key={i}
                  className={`absolute top-0 ${size} ${shape} animate-bounce`}
                  style={{
                    left,
                    background: color,
                    animationDelay: delay,
                    animationDuration: `${1 + (i % 5) * 0.3}s`,
                    opacity: 0.8,
                  }}
                />
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen font-sans" data-theme="sunset">
        <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}>
          {/* Sample Data Toggle */}
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-xl shadow-md" style={{ background: 'hsl(30 40% 96% / 0.9)', backdropFilter: 'blur(12px)', border: '1px solid hsl(30 20% 88%)' }}>
            <Label htmlFor="sample-toggle" className="text-xs font-medium cursor-pointer" style={{ color: 'hsl(20 10% 45%)' }}>Sample Data</Label>
            <Switch
              id="sample-toggle"
              checked={sampleData}
              onCheckedChange={setSampleData}
            />
          </div>

          {/* Screens */}
          {screen === 'welcome' && <WelcomeScreen />}
          {screen === 'mood' && <MoodScreen />}
          {screen === 'budget' && <BudgetScreen />}
          {screen === 'loading' && <LoadingScreen />}
          {screen === 'results' && <ResultsScreen />}
        </div>
      </div>
    </ErrorBoundary>
  )
}
