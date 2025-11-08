/*
File: frontend/src/main.jsx
Role: React entry point which bootstraps the application with error handling and monitoring.
Defines: React DOM mounting, error boundaries, performance monitoring, and app initialization.
API endpoints: None.
Connected to: src/App.jsx, index.css, and error handling components.
Responsibilities: Initialize React app, setup error handling, performance monitoring, and DOM attachment.
*/

import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// ============================================
// Error Boundary Component
// ============================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null 
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console
    console.error('Application Error:', error, errorInfo)
    
    // Update state with error details
    this.setState({
      error,
      errorInfo
    })

    // Here you could send error to logging service
    // logErrorToService(error, errorInfo)
  }

  handleReset = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-red-900 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8">
            {/* Error Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <svg 
                  className="w-10 h-10 text-red-600 dark:text-red-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                  />
                </svg>
              </div>
            </div>

            {/* Error Message */}
            <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
              Oops! Something went wrong
            </h1>
            <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
              The application encountered an unexpected error. Don't worry, your data is safe.
            </p>

            {/* Error Details (Development) */}
            {import.meta.env.DEV && this.state.error && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-auto max-h-60">
                <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2">
                  Error Details (Development Only):
                </h3>
                <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {this.state.error.toString()}
                </pre>
                {this.state.errorInfo && (
                  <pre className="text-xs text-gray-600 dark:text-gray-400 mt-2 whitespace-pre-wrap">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReset}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 
                         transition-all transform hover:scale-105 active:scale-95 font-medium shadow-md"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white 
                         rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all font-medium"
              >
                Reload Page
              </button>
            </div>

            {/* Help Text */}
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
              If the problem persists, please contact support or check the browser console for more details.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// ============================================
// Performance Monitoring
// ============================================
const initPerformanceMonitoring = () => {
  if (import.meta.env.DEV && 'performance' in window) {
    // Log performance metrics
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0]
        if (perfData) {
          console.group('⚡ Performance Metrics')
          console.log('DOM Content Loaded:', `${perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart}ms`)
          console.log('Page Load Time:', `${perfData.loadEventEnd - perfData.loadEventStart}ms`)
          console.log('Total Load Time:', `${perfData.loadEventEnd - perfData.fetchStart}ms`)
          console.groupEnd()
        }
      }, 0)
    })
  }
}

// ============================================
// Theme Initialization
// ============================================
const initTheme = () => {
  // Check localStorage and system preference
  const savedTheme = localStorage.getItem('theme')
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  const theme = savedTheme || systemTheme

  // Apply theme
  if (theme === 'dark') {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      if (e.matches) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  })
}

// ============================================
// Service Worker Registration (PWA Support)
// ============================================
const registerServiceWorker = async () => {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js')
      console.log('✅ Service Worker registered:', registration.scope)
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error)
    }
  }
}

// ============================================
// App Initialization
// ============================================
const initializeApp = () => {
  // Initialize theme
  initTheme()

  // Initialize performance monitoring
  initPerformanceMonitoring()

  // Register service worker
  registerServiceWorker()

  // Log app info in development
  if (import.meta.env.DEV) {
    console.log(
      '%c🚀 Human Sentiment Analyzer',
      'font-size: 20px; font-weight: bold; color: #4F46E5;'
    )
    console.log(
      '%cEnvironment: Development',
      'font-size: 12px; color: #10B981;'
    )
    console.log(
      '%cReact Version:', React.version,
      'font-size: 12px; color: #6366F1;'
    )
  }
}

// ============================================
// Root Element Check
// ============================================
const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error(
    'Failed to find the root element. Make sure your HTML has a <div id="root"></div> element.'
  )
}

// ============================================
// Render Application
// ============================================
try {
  // Initialize app
  initializeApp()

  // Create and render root
  const root = createRoot(rootElement)
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  )

  // Log successful mount in development
  if (import.meta.env.DEV) {
    console.log('✅ Application mounted successfully')
  }
} catch (error) {
  // Critical error during initialization
  console.error('❌ Critical error during app initialization:', error)
  
  // Show fallback error UI
  rootElement.innerHTML = `
    <div style="
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(to bottom right, #FEE2E2, #FECACA);
      padding: 20px;
      font-family: system-ui, -apple-system, sans-serif;
    ">
      <div style="
        max-width: 500px;
        background: white;
        border-radius: 12px;
        padding: 40px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        text-align: center;
      ">
        <div style="
          width: 60px;
          height: 60px;
          background: #FEE2E2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        ">
          <span style="font-size: 30px;">⚠️</span>
        </div>
        <h1 style="
          font-size: 24px;
          font-weight: bold;
          color: #1F2937;
          margin-bottom: 10px;
        ">Failed to Load Application</h1>
        <p style="
          color: #6B7280;
          margin-bottom: 20px;
          line-height: 1.5;
        ">
          The application failed to initialize. Please try refreshing the page or check your browser console for more details.
        </p>
        <button 
          onclick="window.location.reload()" 
          style="
            padding: 12px 24px;
            background: #4F46E5;
            color: white;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            font-size: 14px;
          "
        >
          Reload Page
        </button>
      </div>
    </div>
  `
}

// ============================================
// Hot Module Replacement (HMR) for Development
// ============================================
if (import.meta.hot) {
  import.meta.hot.accept()
}