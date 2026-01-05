'use client'

import { useState, useEffect } from 'react'
import { FaChartBar, FaComments, FaClock, FaArrowTrendingUp } from 'react-icons/fa'
import Link from 'next/link'

interface ConversationPreview {
  id: string
  preview: string
  timestamp: Date
  messageCount: number
}

interface ConversationDetail {
  id: string
  messages: Array<{
    type: 'user' | 'agent'
    content: string
    timestamp: Date
  }>
}

export default function AdminDashboard() {
  const [conversations, setConversations] = useState<ConversationPreview[]>([])
  const [selectedConversation, setSelectedConversation] = useState<ConversationDetail | null>(null)
  const [stats, setStats] = useState({
    totalConversations: 0,
    averageResponseTime: '0ms',
    satisfactionRate: '0%',
  })

  // Load mock data - in production, this would come from a database
  useEffect(() => {
    const storedConversations = localStorage.getItem('admin_conversations')
    if (storedConversations) {
      try {
        const parsed = JSON.parse(storedConversations)
        setConversations(parsed)
        setStats({
          totalConversations: parsed.length,
          averageResponseTime: '245ms',
          satisfactionRate: '92%',
        })
      } catch (e) {
        // Failed to parse
      }
    }
  }, [])

  const handleSelectConversation = (id: string) => {
    const stored = localStorage.getItem('admin_conversations')
    if (stored) {
      try {
        const conversations = JSON.parse(stored)
        const conv = conversations.find((c: any) => c.id === id)
        if (conv && conv.fullMessages) {
          setSelectedConversation({
            id,
            messages: conv.fullMessages,
          })
        }
      } catch (e) {
        // Failed to parse
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-gray-400 mt-1">Monitor conversations and analytics</p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Back to Chat
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Conversations</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totalConversations}</p>
              </div>
              <div className="p-3 bg-blue-900 rounded-lg">
                <MessageSquare className="text-blue-400" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Avg Response Time</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.averageResponseTime}</p>
              </div>
              <div className="p-3 bg-green-900 rounded-lg">
                <Clock className="text-green-400" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Satisfaction Rate</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.satisfactionRate}</p>
              </div>
              <div className="p-3 bg-purple-900 rounded-lg">
                <TrendingUp className="text-purple-400" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1 bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare size={20} />
                Recent Conversations
              </h2>
            </div>

            <div className="divide-y divide-gray-700 max-h-96 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-6 text-center text-gray-400">
                  <p className="text-sm">No conversations yet</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`w-full text-left p-4 hover:bg-gray-700 transition-colors ${
                      selectedConversation?.id === conv.id ? 'bg-gray-700' : ''
                    }`}
                  >
                    <p className="text-sm text-white line-clamp-2 mb-2">{conv.preview}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        {conv.messageCount} messages
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(conv.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Conversation Details */}
          <div className="lg:col-span-2 bg-gray-800 rounded-lg border border-gray-700 overflow-hidden flex flex-col">
            {selectedConversation ? (
              <>
                <div className="p-6 border-b border-gray-700">
                  <h2 className="text-lg font-bold text-white">Conversation Details</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {selectedConversation.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-md px-4 py-3 rounded-lg ${
                          msg.type === 'user'
                            ? 'bg-blue-600 text-white rounded-br-none'
                            : 'bg-gray-700 text-gray-100 rounded-bl-none'
                        }`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                        <span
                          className={`text-xs mt-2 block ${
                            msg.type === 'user' ? 'text-blue-100' : 'text-gray-400'
                          }`}
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="p-4 bg-gray-700 rounded-lg mb-4 inline-block">
                    <BarChart3 className="text-gray-400" size={32} />
                  </div>
                  <p className="text-gray-400 text-sm">
                    Select a conversation to view details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
