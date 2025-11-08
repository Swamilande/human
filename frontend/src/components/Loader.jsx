/*
File: frontend/src/components/Loader.jsx
Role: Animated loader component used during API calls and loading states.
Defines: `Loader` component with multiple variants and customization options.
API endpoints: None.
Connected to: `src/App.jsx` which shows this component when `loading` is true.
Responsibilities: Provide visual loading affordances with various styles and sizes.
*/

import React from 'react'

/**
 * Loader component with multiple variants and customization options
 * @param {Object} props
 * @param {string} props.variant - Type of loader: 'spinner', 'dots', 'pulse', 'bars' (default: 'spinner')
 * @param {string} props.size - Size: 'sm', 'md', 'lg', 'xl' (default: 'md')
 * @param {string} props.color - Color: 'indigo', 'blue', 'green', 'purple', 'pink' (default: 'indigo')
 * @param {string} props.text - Optional loading text to display
 * @param {boolean} props.fullscreen - Whether to show as fullscreen overlay (default: false)
 * @param {string} props.className - Additional CSS classes
 */
export default function Loader({ 
  variant = 'spinner', 
  size = 'md', 
  color = 'indigo',
  text = '',
  fullscreen = false,
  className = ''
}) {
  
  // Size mappings
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  }

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4'
  }

  const barSizes = {
    sm: 'w-1 h-3',
    md: 'w-1.5 h-4',
    lg: 'w-2 h-6',
    xl: 'w-3 h-8'
  }

  // Color mappings
  const colorClasses = {
    indigo: 'border-indigo-500 bg-indigo-500',
    blue: 'border-blue-500 bg-blue-500',
    green: 'border-green-500 bg-green-500',
    purple: 'border-purple-500 bg-purple-500',
    pink: 'border-pink-500 bg-pink-500'
  }

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg'
  }

  // Spinner variant
  const SpinnerLoader = () => (
    <div 
      className={`${sizeClasses[size]} border-2 ${colorClasses[color].split(' ')[0]} border-t-transparent rounded-full animate-spin`}
      role="status"
      aria-label="Loading"
    />
  )

  // Dots variant
  const DotsLoader = () => (
    <div className="flex space-x-1.5" role="status" aria-label="Loading">
      <div 
        className={`${dotSizes[size]} ${colorClasses[color].split(' ')[1]} rounded-full animate-bounce`}
        style={{ animationDelay: '0ms' }}
      />
      <div 
        className={`${dotSizes[size]} ${colorClasses[color].split(' ')[1]} rounded-full animate-bounce`}
        style={{ animationDelay: '150ms' }}
      />
      <div 
        className={`${dotSizes[size]} ${colorClasses[color].split(' ')[1]} rounded-full animate-bounce`}
        style={{ animationDelay: '300ms' }}
      />
    </div>
  )

  // Pulse variant
  const PulseLoader = () => (
    <div className="relative" role="status" aria-label="Loading">
      <div 
        className={`${sizeClasses[size]} ${colorClasses[color].split(' ')[1]} rounded-full animate-ping absolute opacity-75`}
      />
      <div 
        className={`${sizeClasses[size]} ${colorClasses[color].split(' ')[1]} rounded-full relative`}
      />
    </div>
  )

  // Bars variant
  const BarsLoader = () => (
    <div className="flex space-x-1" role="status" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`${barSizes[size]} ${colorClasses[color].split(' ')[1]} rounded animate-pulse`}
          style={{ 
            animationDelay: `${i * 150}ms`,
            animationDuration: '1s'
          }}
        />
      ))}
    </div>
  )

  // Select loader variant
  const getLoader = () => {
    switch (variant) {
      case 'dots':
        return <DotsLoader />
      case 'pulse':
        return <PulseLoader />
      case 'bars':
        return <BarsLoader />
      case 'spinner':
      default:
        return <SpinnerLoader />
    }
  }

  const loaderContent = (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      {getLoader()}
      {text && (
        <p className={`${textSizes[size]} text-gray-600 dark:text-gray-300 font-medium animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  )

  // Fullscreen overlay
  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50">
        {loaderContent}
      </div>
    )
  }

  return loaderContent
}

// Example usage component for demonstration
export function LoaderExample() {
  const [loading, setLoading] = React.useState(true)
  const [fullscreen, setFullscreen] = React.useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Loader Component Examples
        </h1>

        {/* Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => setLoading(!loading)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {loading ? 'Hide Loaders' : 'Show Loaders'}
            </button>
            <button
              onClick={() => setFullscreen(!fullscreen)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Toggle Fullscreen Loader
            </button>
          </div>
        </div>

        {loading && (
          <div className="space-y-8">
            {/* Variants */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Variants
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Loader variant="spinner" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Spinner</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader variant="dots" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Dots</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader variant="pulse" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Pulse</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader variant="bars" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Bars</span>
                </div>
              </div>
            </div>

            {/* Sizes */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Sizes
              </h2>
              <div className="flex items-end gap-8 justify-center">
                <div className="flex flex-col items-center gap-2">
                  <Loader size="sm" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Small</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader size="md" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Medium</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader size="lg" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Large</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Loader size="xl" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">X-Large</span>
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Colors
              </h2>
              <div className="flex gap-8 justify-center">
                <Loader color="indigo" variant="spinner" />
                <Loader color="blue" variant="dots" />
                <Loader color="green" variant="pulse" />
                <Loader color="purple" variant="bars" />
                <Loader color="pink" variant="spinner" />
              </div>
            </div>

            {/* With Text */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                With Text
              </h2>
              <div className="flex flex-col items-center gap-8">
                <Loader text="Loading..." variant="spinner" size="lg" />
                <Loader text="Processing your request..." variant="dots" color="blue" />
                <Loader text="Analyzing sentiment..." variant="pulse" color="green" size="lg" />
              </div>
            </div>
          </div>
        )}

        {/* Fullscreen loader */}
        {fullscreen && (
          <Loader 
            fullscreen 
            variant="pulse" 
            size="xl" 
            color="purple" 
            text="Loading fullscreen content..."
          />
        )}
      </div>
    </div>
  )
}