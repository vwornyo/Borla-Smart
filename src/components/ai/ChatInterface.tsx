import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useVoiceCommands } from "@/contexts/VoiceCommandContext";
import {
  Send,
  X,
  Bot,
  User,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from "lucide-react";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

interface ChatInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm Elila, your AI assistant for waste management and home services. How can I help you today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    processTextCommand,
    isSpeaking,
    speak,
    socketConnected,
  } = useVoiceCommands();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (transcript && isListening) {
      setInputMessage(transcript);
    }
  }, [transcript, isListening]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    // Process the command through voice command system
    processTextCommand(inputMessage);

    // Simulate AI response (in a real app, this would come from the backend)
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateAIResponse(inputMessage),
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);

      // Speak the AI response
      speak(aiResponse.text);
    }, 1000);
  };

  const generateAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();

    // Enhanced AI responses with more context and capabilities
    if (input.includes("schedule") || input.includes("book")) {
      return "I can help you schedule a service! We offer waste collection, home cleaning, fumigation, landscaping, septic tank services, water supply, and scrap collection. Would you like me to open the scheduler or provide pricing information for a specific service?";
    }

    if (
      input.includes("price") ||
      input.includes("cost") ||
      input.includes("quote")
    ) {
      return "I can calculate pricing for you! Our rates depend on service type, location, frequency, and size. For example: Waste collection starts at $15, home cleaning at $25/hour, and fumigation at $30 per room. Which service would you like a detailed quote for?";
    }

    if (
      input.includes("track") ||
      input.includes("status") ||
      input.includes("provider")
    ) {
      return "I can help you track your services in real-time! You can see your provider's location, estimated arrival time, and contact them directly. Would you like me to open the tracking interface or check the status of a specific service?";
    }

    if (
      input.includes("waste") ||
      input.includes("recycling") ||
      input.includes("disposal")
    ) {
      return "Here are some waste management tips: Separate organic waste from recyclables, use biodegradable bags when possible, and schedule regular pickups to maintain hygiene. We also offer specialized services for electronic waste and hazardous materials. Need help with a specific type of waste?";
    }

    if (
      input.includes("payment") ||
      input.includes("bill") ||
      input.includes("invoice")
    ) {
      return "We accept multiple payment methods including mobile money (MTN, Vodafone, AirtelTigo), credit/debit cards, PayPal, and in-app wallet. All payments are secure and you'll receive digital receipts. Need help with a payment issue?";
    }

    if (
      input.includes("cancel") ||
      input.includes("reschedule") ||
      input.includes("change")
    ) {
      return "You can reschedule or cancel services up to 24 hours before the scheduled time without penalty. Go to your dashboard, find the service, and select 'Reschedule' or 'Cancel'. Would you like me to help you with a specific booking?";
    }

    if (
      input.includes("emergency") ||
      input.includes("urgent") ||
      input.includes("immediate")
    ) {
      return "For urgent services, we offer same-day booking for waste collection and cleaning services (subject to availability). Emergency fumigation and septic services are available 24/7. What type of urgent service do you need?";
    }

    if (
      input.includes("eco") ||
      input.includes("environment") ||
      input.includes("green")
    ) {
      return "We're committed to environmental sustainability! We partner with certified recycling facilities, use eco-friendly cleaning products, and provide carbon footprint tracking for your services. Our green initiatives have helped divert over 10,000 tons of waste from landfills this year!";
    }

    if (
      input.includes("area") ||
      input.includes("location") ||
      input.includes("coverage")
    ) {
      return "We currently serve Greater Accra, Kumasi, Takoradi, and surrounding areas. Our coverage is expanding monthly. Enter your location in the app to check availability and get accurate pricing for your area.";
    }

    return (
      "I understand you're asking about: \"" +
      userInput +
      '". I can help with service scheduling, tracking, payments, waste management tips, and account management. Could you be more specific about what you need assistance with?'
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isOpen) return null;

  return (
    <Card className="w-full max-w-2xl h-[600px] flex flex-col bg-white shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center space-x-2">
          <Bot className="h-5 w-5 text-blue-600" />
          <span>Elila AI Assistant</span>
          {socketConnected && (
            <Badge
              variant="outline"
              className="text-green-600 border-green-600"
            >
              Connected
            </Badge>
          )}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col space-y-4 p-4">
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-2 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.sender === "ai" && (
                  <div className="flex-shrink-0">
                    <Bot className="h-6 w-6 text-blue-600" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                {message.sender === "user" && (
                  <div className="flex-shrink-0">
                    <User className="h-6 w-6 text-gray-600" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start space-x-2">
                <Bot className="h-6 w-6 text-blue-600" />
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message or use voice commands..."
              className="pr-12"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2"
              onClick={toggleListening}
            >
              {isListening ? (
                <Mic className="h-4 w-4 text-red-600 animate-pulse" />
              ) : (
                <MicOff className="h-4 w-4" />
              )}
            </Button>
          </div>
          <Button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => speak("Voice feedback is active")}
            disabled={isSpeaking}
          >
            {isSpeaking ? (
              <Volume2 className="h-4 w-4 animate-pulse" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </Button>
        </div>

        {isListening && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
            <p className="text-sm text-blue-800">
              🎤 Listening... {transcript && `"${transcript}"`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChatInterface;
