/**
 * MAIN PAGE - Build your UI here!
 *
 * FILE STRUCTURE (DO NOT CHANGE):
 * - app/page.tsx       ← YOU ARE HERE - main page
 * - app/layout.tsx     ← root layout (pre-configured)
 * - app/error.tsx      ← error boundary (pre-configured)
 * - app/not-found.tsx  ← 404 page (pre-configured)
 * - app/loading.tsx    ← loading state (pre-configured)
 * - app/api/           ← API routes
 * - src/components/ui/ ← shadcn/ui components
 * - src/lib/utils.ts   ← cn() helper
 *
 * ⚠️ NEVER create src/app/ - files go in app/ directly!
 * ⚠️ NEVER create error.tsx, not-found.tsx - use the ones here!
 * ⚠️ NEVER import from 'next/document' - App Router doesn't use it!
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { FaPaperPlane, FaCog, FaComments, FaSpinner } from 'react-icons/fa'
import Link from 'next/link'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
}

const AGENT_ID = '695b60b3c2dad05ba69ac857'

const suggestedTopics = [
  { label: 'Pricing', icon: '💰' },
  { label: 'Getting Started', icon: '🚀' },
  { label: 'Account Help', icon: '👤' },
  { label: 'Billing', icon: '💳' },
]

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSessionId(`session-${Date.now()}`)
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      type: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agent_id: AGENT_ID,
          session_id: sessionId,
        }),
      })

      const data = await response.json()

      let agentResponse = 'I encountered an issue processing your request. Please try again.'

      if (data.success && data.response) {
        if (typeof data.response === 'string') {
          agentResponse = data.response
        } else if (typeof data.response === 'object' && data.response.message) {
          agentResponse = data.response.message
        } else if (typeof data.response === 'object') {
          agentResponse = JSON.stringify(data.response, null, 2)
        }
      } else if (data.error) {
        agentResponse = `Error: ${data.error}`
      }

      const agentMessage: Message = {
        id: `msg-${Date.now()}-agent`,
        type: 'agent',
        content: agentResponse,
        timestamp: new Date(),
      }

      setMessages((prev) => {
        const updated = [...prev, agentMessage]
        saveConversationHistory(updated)
        return updated
      })
    } catch (error) {
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        type: 'agent',
        content: 'Connection error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const saveConversationHistory = (msgs: Message[]) => {
    try {
      const conversations = JSON.parse(localStorage.getItem('admin_conversations') || '[]')
      const conversationId = sessionId

      const existingIndex = conversations.findIndex((c: any) => c.id === conversationId)
      const preview = msgs.find((m) => m.type === 'user')?.content || 'New conversation'

      const conversation = {
        id: conversationId,
        preview: preview.substring(0, 50) + (preview.length > 50 ? '...' : ''),
        timestamp: new Date(),
        messageCount: msgs.filter((m) => m.type !== 'agent').length,
        fullMessages: msgs.map((m) => ({
          type: m.type,
          content: m.content,
          timestamp: m.timestamp.toISOString(),
        })),
      }

      if (existingIndex >= 0) {
        conversations[existingIndex] = conversation
      } else {
        conversations.unshift(conversation)
      }

      localStorage.setItem('admin_conversations', JSON.stringify(conversations.slice(0, 50)))
    } catch (e) {
      // Silent fail
    }
  }

  const handleSuggestedTopic = (topic: string) => {
    sendMessage(topic)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FaComments className="text-blue-600" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Support Assistant</h1>
              <p className="text-sm text-gray-500">Online and ready to help</p>
            </div>
          </div>
          <Link
            href="/admin"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-900"
            title="Admin Dashboard"
          >
            <FaCog size={24} />
          </Link>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-96">
              <div className="p-4 bg-white rounded-xl shadow-sm mb-6">
                <FaComments className="text-blue-400" size={48} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Hi! I'm your support assistant.
              </h2>
              <p className="text-gray-600 text-center mb-8">
                How can I help you today?
              </p>

              {/* Suggested Topics */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                {suggestedTopics.map((topic) => (
                  <button
                    key={topic.label}
                    onClick={() => handleSuggestedTopic(topic.label)}
                    className="p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all text-sm font-medium text-gray-700"
                  >
                    <span className="mr-2">{topic.icon}</span>
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-md lg:max-w-lg px-4 py-3 rounded-lg ${
                      msg.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-900 rounded-bl-none border border-gray-200'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                    <span
                      className={`text-xs mt-2 block ${
                        msg.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-900 rounded-lg rounded-bl-none border border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FaSpinner className="animate-spin" size={16} />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              maxLength={500}
              disabled={isLoading}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"
            >
              <FaPaperPlane size={18} />
              Send
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Character count: {input.length}/500
          </p>
        </div>
      </div>
    </div>
  )
}
