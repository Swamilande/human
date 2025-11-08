/*
File: frontend/src/components/SentimentCard.jsx
Role: Presentational React component that displays sentiment results with enhanced visuals.
Defines: `SentimentCard` component which accepts `result` prop ({ label, score }).
API endpoints: None (reads `result` prop passed by `App`).
Connected to: `src/App.jsx` which passes the `result` object.
Responsibilities: Render label, confidence percentage, progress bar, icon, and style based on sentiment.
*/

import React, { useEffect, useState } from 'react'
import { Smile, Frown, Meh, TrendingUp, Award, AlertCircle } from 'lucide-react'

/**
 * Get sentiment configuration (color, icon, label)
 */
const getSentimentConfig = (label) => {
  if (!label) {
    return {
      colors: 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600',
      textColor: 'text-gray-700 dark:text-gray-300',
      badgeColor: 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
      icon: AlertCircle,
      iconColor: 'text-gray-500 dark:text-gray-400',
      progressColor: 'bg-gray-400',
      displayLabel: 'Unknown'
    }
  }

  const l = label.toLowerCase()
  
  if (l.includes('pos') || l.includes('positive')) {
    return {
      colors: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700',
      textColor: 'text-emerald-900 dark:text-emerald-100',
      badgeColor: 'bg-emerald-500 text-white',
      icon: Smile,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      progressColor: 'bg-gradient-to-r from-emerald-400 to-emerald-600',
      displayLabel: 'Positive'
    }
  }
  
  if (l.includes('neg') || l.includes('negative')) {
    return {
      colors: 'bg-rose-50 dark:bg-rose-900/20 border-rose-300 dark:border-rose-700',
      textColor: 'text-rose-900 dark:text-rose-100',
      badgeColor: 'bg-rose-500 text-white',
      icon: Frown,
      iconColor: 'text-rose-600 dark:text-rose-400',
      progressColor: 'bg-gradient-to-r from-rose-400 to-rose-600',
      displayLabel: 'Negative'
    }
  }
  
  // Neutral or other
  return {
    colors: 'bg-sky-50 dark:bg-sky-900/20 border-sky-300 dark:border-sky-700',
    textColor: 'text-sky-900 dark:text-sky-100',
    badgeColor: 'bg-sky-500 text-white',
    icon: Meh,
    iconColor: 'text-sky-600 dark:text-sky-400',
    progressColor: 'bg-gradient-to-r from-sky-400 to-sky-600',
    displayLabel: 'Neutral'
  }
}

/**
 * Get confidence level description
 */
const getConfidenceLevel = (score) => {
  if (score >= 0.9) return { label: 'Very High', icon: Award, color: 'text-green-600 dark:text-green-400' }
  if (score >= 0.75) return { label: 'High', icon: TrendingUp, color: 'text-blue-600 dark:text-blue-400' }
  if (score >= 0.6) return { label: 'Moderate', icon: TrendingUp, color: 'text-yellow-600 dark:text-yellow-400' }
  return { label: 'Low', icon: AlertCircle, color: 'text-orange-600 dark:text-orange-400' }
}

/**
 * SentimentCard Component
 * @param {Object} props
 * @param {Object} props.result - Sentiment result object with label and score
 * @param {boolean} props.showDetails - Show detailed information (default: true)
 * @param {boolean} props.animated - Enable animations (default: true)
 * @param {string} props.className - Additional CSS classes
 */
export default function SentimentCard({ 
  result, 
  showDetails = true,
  animated = true,
  className = '' 
}) {
  const [progress, setProgress] = useState(0)
  const { label, score } = result || {}
  const pct = (score || 0) * 100
  const config = getSentimentConfig(label)
  const confidence = getConfidenceLevel(score || 0)
  
  const Icon = config.icon
  const ConfidenceIcon = confidence.icon

  // Animate progress bar
  useEffect(() => {
    if (animated && score) {
      setProgress(0)
      const timer = setTimeout(() => setProgress(pct), 100)
      return () => clearTimeout(timer)
    } else {
      setProgress(pct)
    }
  }, [score, pct, animated])

  return (
    <div 
      className={`
        border-2 rounded-xl shadow-lg overflow-hidden
        transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl
        ${config.colors}
        ${animated ? 'animate-fadeIn' : ''}
        ${className}
      `}
    >
      {/* Header Section */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          {/* Icon and Label */}
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-lg ${config.badgeColor} shadow-md`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`text-2xl font-bold ${config.textColor}`}>
                {config.displayLabel}
              </h3>
              <p className="text-sm opacity-70 mt-0.5">
                Sentiment Analysis Result
              </p>
            </div>
          </div>

          {/* Confidence Badge */}
          <div className={`flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/50 dark:bg-black/20 ${confidence.color}`}>
            <ConfidenceIcon className="w-4 h-4" />
            <span className="text-xs font-semibold">{confidence.label}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium opacity-80">Confidence</span>
            <span className="text-lg font-bold">{pct.toFixed(1)}%</span>
          </div>
          <div className="relative h-3 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
            <div 
              className={`h-full ${config.progressColor} transition-all duration-1000 ease-out rounded-full`}
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/30 animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Details Section */}
        {showDetails && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-black/10 dark:border-white/10">
            <div className="space-y-1">
              <p className="text-xs opacity-60 uppercase tracking-wide">Raw Score</p>
              <p className="text-lg font-mono font-semibold">
                {score !== undefined ? score.toFixed(4) : 'N/A'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs opacity-60 uppercase tracking-wide">Label</p>
              <p className="text-lg font-semibold">
                {label || 'Unknown'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Accent */}
      <div className={`h-1 ${config.progressColor}`} />
    </div>
  )
}

// Compact variant
export function SentimentCardCompact({ result, className = '' }) {
  const { label, score } = result || {}
  const pct = (score || 0) * 100
  const config = getSentimentConfig(label)
  const Icon = config.icon

  return (
    <div 
      className={`
        flex items-center justify-between p-4 rounded-lg border-2
        ${config.colors} ${className}
      `}
    >
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${config.badgeColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className={`font-semibold ${config.textColor}`}>{config.displayLabel}</p>
          <p className="text-xs opacity-70">{pct.toFixed(1)}% confidence</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs opacity-60">Score</p>
        <p className="font-mono font-semibold">{score?.toFixed(3) || 'N/A'}</p>
      </div>
    </div>
  )
}

// Example usage component
export function SentimentCardExample() {
  const [selectedExample, setSelectedExample] = useState(0)

  const examples = [
    { label: 'POSITIVE', score: 0.95, text: 'I absolutely love this product!' },
    { label: 'NEGATIVE', score: 0.88, text: 'This is terrible and disappointing.' },
    { label: 'NEUTRAL', score: 0.72, text: 'It works as expected.' },
    { label: 'POSITIVE', score: 0.65, text: 'Pretty good overall.' },
    { label: 'NEGATIVE', score: 0.55, text: 'Not great, could be better.' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        .animate-shimmer::after {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          left: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shimmer 2s infinite;
        }
      `}</style>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Sentiment Card Components
        </h1>

        {/* Example Selector */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Select Example
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {examples.map((example, index) => (
              <button
                key={index}
                onClick={() => setSelectedExample(index)}
                className={`text-left p-3 rounded-lg border-2 transition-all ${
                  selectedExample === index
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <p className="font-medium text-gray-900 dark:text-white">"{example.text}"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {example.label} ({(example.score * 100).toFixed(1)}% confidence)
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Full Card */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Full Card
          </h3>
          <SentimentCard 
            result={examples[selectedExample]} 
            showDetails={true}
            animated={true}
          />
        </div>

        {/* Compact Variant */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Compact Variant
          </h3>
          <SentimentCardCompact result={examples[selectedExample]} />
        </div>

        {/* Multiple Cards */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            All Variants
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examples.slice(0, 4).map((example, index) => (
              <SentimentCard 
                key={index}
                result={example}
                showDetails={false}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}