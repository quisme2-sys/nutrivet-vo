"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MessageCircle, X, Send, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

interface Message {
  id: string
  text: string
  sender: "user" | "bot"
  timestamp: Date
}

export function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm NutriVet Assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const getBotResponse = (userMessage: string): string => {
    const lower = userMessage.toLowerCase()

    // Disease-related
    if (lower.includes("disease") || lower.includes("sick") || lower.includes("symptom")) {
      return "For disease reporting, you can submit a detailed report with symptoms and location from the Disease Reports section. Make sure to select the affected animal, describe symptoms, and provide GPS coordinates. Is there a specific disease you're concerned about?"
    }

    if (lower.includes("vaccine") || lower.includes("vaccination")) {
      return "Vaccination is crucial for disease prevention. Keep your animals' vaccination records updated in the system. Different animals may require different vaccine schedules. Consult with a veterinarian for specific recommendations."
    }

    if (lower.includes("advisory") || lower.includes("alert")) {
      return "Check the Advisories section regularly for latest health alerts and prevention guidelines. These are updated by veterinary experts and contain important disease prevention measures."
    }

    // Animal management
    if (lower.includes("animal") || lower.includes("herd") || lower.includes("livestock")) {
      return 'You can add and manage your animals in the "My Animals" section. Keep track of their health status, breed information, and vaccination dates. This helps in disease tracking and early intervention.'
    }

    // Map/location
    if (lower.includes("location") || lower.includes("map") || lower.includes("gps")) {
      return "When submitting a disease report, you can enter GPS coordinates manually or use your device's current location. Accurate location data helps veterinary authorities respond quickly."
    }

    // Help
    if (lower.includes("help") || lower.includes("how") || lower.includes("guide")) {
      return "I can help with:\n- Disease reporting\n- Animal management\n- Advisories and alerts\n- Vaccination tracking\n- Location/GPS information\n\nWhat would you like to know more about?"
    }

    // Default
    return "Thank you for your question. For more detailed help, please visit the advisories section or contact your local veterinary office. Is there anything else I can help you with?"
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(inputValue),
        sender: "bot",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botResponse])
      setIsLoading(false)
    }, 600)
  }

  if (!user) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-96 h-96 bg-card border border-border rounded-lg shadow-lg flex flex-col animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-primary text-primary-foreground p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              <span className="font-bold">NutriVet Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-primary/80 p-1 rounded">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg text-sm whitespace-pre-wrap ${
                    message.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-foreground px-4 py-2 rounded-lg rounded-bl-none flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type a message..."
              className="bg-background"
            />
            <Button size="icon" onClick={handleSendMessage} disabled={!inputValue.trim() || isLoading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <Button
        size="lg"
        className="rounded-full w-16 h-16 shadow-lg hover:shadow-xl transition-shadow"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </Button>
    </div>
  )
}
