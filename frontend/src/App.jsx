/*
File: frontend/src/App.jsx
Role: Main React component and UI glue for the Human Sentiment Analyzer frontend.
Defines: `App` component with enhanced UX, history tracking, and batch analysis.
API endpoints: Calls backend POST `/predict` and `/predict/batch`.
Connected to: Enhanced components (SentimentCard, Loader, Navbar) and index.css.
Responsibilities: Manage text input, API calls, loading/error states, history, and display results.
*/

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Clock, AlertTriangle, CheckCircle, Trash2, Download, Upload } from 'lucide-react'
import SentimentCard from './components/SentimentCard'
import Loader from './components/Loader'
import Navbar from './components/Navbar'

// API Configuration
const API_BASE_URL = 'http://localhost:8000'

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

export default function App() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [apiHealth, setApiHealth] = useState(null)

  const MAX_CHARS = 5000

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('sentimentHistory')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (e) {
        console.error('Failed to load history:', e)
      }
    }
    
    // Check API health
    checkApiHealth()
  }, [])

  // Save history to localStorage
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('sentimentHistory', JSON.stringify(history))
    }
  }, [history])

  // Update character count
  useEffect(() => {
    setCharCount(text.length)
  }, [text])

  // Check API health
  const checkApiHealth = async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/health`)
      const data = await resp.json()
      setApiHealth({ status: 'healthy', data })
    } catch (err) {
      setApiHealth({ status: 'unhealthy', error: err.message })
    }
  }

  // Submit analysis
  const submit = async () => {
    if (!text.trim()) {
      setError({ message: 'Please enter some text to analyze' })
      return
    }
    
    if (text.length > MAX_CHARS) {
      setError({ message: `Text exceeds maximum length of ${MAX_CHARS} characters` })
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const resp = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      })

      if (!resp.ok) {
        const errorData = await resp.json()
        throw new Error(errorData.detail || 'Failed to analyze sentiment')
      }

      const analysisResult = await resp.json()
      setResult(analysisResult)

      // Add to history
      const historyItem = {
        id: Date.now(),
        text: text.trim(),
        result: analysisResult.result,
        timestamp: new Date().toISOString(),
        processingTime: analysisResult.processing_time_ms
      }
      
      setHistory(prev => [historyItem, ...prev].slice(0, 50)) // Keep last 50
    } catch (err) {
      console.error('Analysis error:', err)
      setError({
        message: err.message || 'Failed to analyze sentiment',
        statusCode: err?.response?.status
      })
    } finally {
      setLoading(false)
    }
  }

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      submit()
    }
  }

  // Clear form
  const clearForm = () => {
    setText('')
    setResult(null)
    setError(null)
  }

  // Clear history
  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      setHistory([])
      localStorage.removeItem('sentimentHistory')
    }
  }

  // Load from history
  const loadFromHistory = (item) => {
    setText(item.text)
    setResult({ result: item.result })
    setShowHistory(false)
  }

  // Delete history item
  const deleteHistoryItem = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id))
  }

  // Export history
  const exportHistory = () => {
    const dataStr = JSON.stringify(history, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `sentiment-history-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Quick examples
  const examples = [
    "I absolutely love this product! It exceeded all my expectations.",
    "This is the worst experience I've ever had. Completely disappointed.",
    "It's okay, nothing special but it works fine.",
    "The customer service was terrible and the product broke immediately.",
    "Amazing quality! I'm so happy with my purchase and will buy again!"
  ]

  const loadExample = (example) => {
    setText(example)
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900">
      {/* Navbar */}
      <Navbar 
        title="Sentiment Analyzer"
        showThemeToggle={true}
        showGithub={true}
      />

      {/* API Status Banner */}
      {apiHealth?.status === 'unhealthy' && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="bg-red-500 text-white px-4 py-3 text-center"
        >
          <div className="flex items-center justify-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>API is currently unavailable. Please check your backend server.</span>
          </div>
        </motion.div>
      )}

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              AI Sentiment Analyzer
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Analyze text sentiment with AI-powered accuracy
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Powered by DistilBERT • Real-time Analysis • High Accuracy
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Analysis Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="space-y-4">
                {/* Text Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Enter Text to Analyze
                  </label>
                  <textarea
                    rows={6}
                    className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                             dark:bg-gray-700 dark:text-white resize-none transition-all"
                    placeholder="Type or paste your text here... (Cmd/Ctrl + Enter to analyze)"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    maxLength={MAX_CHARS}
                  />
                  <div className="flex items-center justify-between mt-2 text-sm">
                    <span className={`${charCount > MAX_CHARS * 0.9 ? 'text-orange-600' : 'text-gray-500'}`}>
                      {charCount} / {MAX_CHARS} characters
                    </span>
                    {charCount > 0 && (
                      <span className="text-gray-500">
                        ~{Math.ceil(charCount / 5)} words
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={submit}
                    disabled={loading || !text.trim() || apiHealth?.status === 'unhealthy'}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg 
                             hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed
                             transition-all transform hover:scale-105 active:scale-95 font-medium shadow-md"
                  >
                    <Sparkles className="w-5 h-5" />
                    {loading ? 'Analyzing...' : 'Analyze Sentiment'}
                  </button>

                  <button
                    onClick={clearForm}
                    disabled={loading}
                    className="px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg 
                             hover:bg-gray-50 dark:hover:bg-gray-700 transition-all font-medium
                             text-gray-700 dark:text-gray-300"
                  >
                    Clear
                  </button>

                  {loading && <Loader variant="dots" color="indigo" />}
                </div>

                {/* Quick Examples */}
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Try an example:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {examples.slice(0, 3).map((example, idx) => (
                      <button
                        key={idx}
                        onClick={() => loadExample(example)}
                        className="text-xs px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 
                                 dark:text-indigo-400 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/50 
                                 transition-all"
                      >
                        Example {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Error Display */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={fadeInUp}
                    className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 
                             dark:border-red-800 rounded-lg"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-red-800 dark:text-red-200">Error</p>
                        <p className="text-sm text-red-600 dark:text-red-300 mt-1">
                          {error.message}
                        </p>
                        {error.statusCode && (
                          <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                            Status Code: {error.statusCode}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Result Display */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={fadeInUp}
                    className="mt-6"
                  >
                    <SentimentCard result={result.result} showDetails={true} animated={true} />
                    {result.processing_time_ms && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
                        Processed in {result.processing_time_ms.toFixed(2)}ms
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="space-y-6"
          >
            {/* History Panel */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Recent History
                  </h3>
                </div>
                <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 
                               dark:text-indigo-400 px-2 py-1 rounded-full">
                  {history.length}
                </span>
              </div>

              {history.length > 0 ? (
                <>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    <AnimatePresence>
                      {history.slice(0, 10).map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 
                                   dark:hover:bg-gray-600 cursor-pointer transition-all group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div 
                              onClick={() => loadFromHistory(item)}
                              className="flex-1 min-w-0"
                            >
                              <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                {item.text}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`text-xs px-2 py-0.5 rounded ${
                                  item.result.label?.toLowerCase().includes('pos')
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                    : item.result.label?.toLowerCase().includes('neg')
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                    : 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                                }`}>
                                  {item.result.label}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {(item.result.score * 100).toFixed(0)}%
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => deleteHistoryItem(item.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-4 h-4 text-red-500 hover:text-red-700" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={exportHistory}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm 
                               bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 
                               rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                    <button
                      onClick={clearHistory}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm 
                               bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 
                               rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      Clear
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No history yet</p>
                  <p className="text-xs mt-1">Analyzed texts will appear here</p>
                </div>
              )}
            </div>

            {/* Stats Panel */}
            {history.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Statistics
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total Analyzed</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{history.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Positive</span>
                    <span className="font-semibold text-emerald-600">
                      {history.filter(h => h.result.label?.toLowerCase().includes('pos')).length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Negative</span>
                    <span className="font-semibold text-rose-600">
                      {history.filter(h => h.result.label?.toLowerCase().includes('neg')).length}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-8 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Powered by DistilBERT • FastAPI Backend • React Frontend
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          © 2024 Human Sentiment Analyzer • Built with ❤️
        </p>
      </footer>
    </div>
  )
}