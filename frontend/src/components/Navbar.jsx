/*
File: frontend/src/components/Navbar.jsx
Role: Site header / navigation component with theme toggle and responsive menu.
Defines: `Navbar` component with navigation links, theme toggle, and mobile menu.
API endpoints: None.
Connected to: `src/App.jsx` (imported as header component).
Responsibilities: Render app title, navigation links, theme toggle, and mobile menu.
*/

import React, { useState, useEffect } from 'react'
import { Sun, Moon, Menu, X, Activity, Info, Github, FileText } from 'lucide-react'

/**
 * Navbar component with theme toggle and responsive design
 * @param {Object} props
 * @param {string} props.title - App title (default: "Human Sentiment Analyzer")
 * @param {Array} props.links - Navigation links array
 * @param {boolean} props.showThemeToggle - Show theme toggle button (default: true)
 * @param {boolean} props.showGithub - Show GitHub link (default: true)
 * @param {string} props.githubUrl - GitHub repository URL
 */
export default function Navbar({ 
  title = "Human Sentiment Analyzer",
  links = [],
  showThemeToggle = true,
  showGithub = true,
  githubUrl = "https://github.com/yourusername/sentiment-analyzer"
}) {
  const [theme, setTheme] = useState('light')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const initialTheme = savedTheme || systemTheme
    
    setTheme(initialTheme)
    applyTheme(initialTheme)
  }, [])

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const applyTheme = (newTheme) => {
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    applyTheme(newTheme)
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }

  // Default navigation links if none provided
  const defaultLinks = [
    { name: 'Analyze', href: '#analyze', icon: Activity },
    { name: 'About', href: '#about', icon: Info },
    { name: 'Docs', href: '#docs', icon: FileText }
  ]

  const navigationLinks = links.length > 0 ? links : defaultLinks

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-md' 
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {title}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  AI-Powered Analysis
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navigationLinks.map((link, index) => {
                const Icon = link.icon
                return (
                  <a
                    key={index}
                    href={link.href}
                    onClick={link.onClick}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    <span className="font-medium">{link.name}</span>
                  </a>
                )
              })}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-2">
              {/* GitHub Link */}
              {showGithub && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                  aria-label="View on GitHub"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}

              {/* Theme Toggle */}
              {showThemeToggle && (
                <button
                  onClick={toggleTheme}
                  className="flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                  aria-label="Toggle theme"
                >
                  {theme === 'light' ? (
                    <Moon className="w-5 h-5" />
                  ) : (
                    <Sun className="w-5 h-5" />
                  )}
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={toggleMobileMenu}
                className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
            <div className="px-4 py-3 space-y-1">
              {navigationLinks.map((link, index) => {
                const Icon = link.icon
                return (
                  <a
                    key={index}
                    href={link.href}
                    onClick={(e) => {
                      link.onClick && link.onClick(e)
                      setMobileMenuOpen(false)
                    }}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                  >
                    {Icon && <Icon className="w-5 h-5" />}
                    <span className="font-medium">{link.name}</span>
                  </a>
                )
              })}
              
              {showGithub && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                >
                  <Github className="w-5 h-5" />
                  <span className="font-medium">GitHub</span>
                </a>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer to prevent content from hiding under fixed navbar */}
      <div className="h-16" />
    </>
  )
}

// Example usage component for demonstration
export function NavbarExample() {
  const [activeSection, setActiveSection] = useState('analyze')

  const customLinks = [
    { 
      name: 'Analyze', 
      href: '#analyze', 
      icon: Activity,
      onClick: (e) => {
        e.preventDefault()
        setActiveSection('analyze')
      }
    },
    { 
      name: 'About', 
      href: '#about', 
      icon: Info,
      onClick: (e) => {
        e.preventDefault()
        setActiveSection('about')
      }
    },
    { 
      name: 'Documentation', 
      href: '#docs', 
      icon: FileText,
      onClick: (e) => {
        e.preventDefault()
        setActiveSection('docs')
      }
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar 
        title="Human Sentiment Analyzer"
        links={customLinks}
        showThemeToggle={true}
        showGithub={true}
        githubUrl="https://github.com/yourusername/sentiment-analyzer"
      />

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Enhanced Navbar Features
          </h2>
          <ul className="space-y-2 text-gray-700 dark:text-gray-300">
            <li>✨ Smooth scroll effect with backdrop blur</li>
            <li>🌓 Dark/Light theme toggle with localStorage persistence</li>
            <li>📱 Responsive mobile menu</li>
            <li>🎨 Beautiful gradient logo with icon</li>
            <li>🔗 GitHub integration</li>
            <li>⚡ Smooth animations and transitions</li>
            <li>♿ Accessible with ARIA labels</li>
            <li>🎯 Customizable links and actions</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Current Section: {activeSection}
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Click on navigation links to see the active section change. 
            The navbar supports custom click handlers for single-page navigation.
          </p>
        </div>

        {/* Demo content to show scroll effect */}
        <div className="space-y-8">
          {[1, 2, 3, 4, 5].map((num) => (
            <div 
              key={num}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Sample Content Block {num}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Scroll down to see the navbar transform with a backdrop blur effect 
                and shadow. The theme toggle persists across page reloads using localStorage.
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}