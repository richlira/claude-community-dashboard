'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import { Event } from '@/types/event';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIChatWidgetProps {
  events: Event[];
}

export function AIChatWidget({ events }: AIChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your community event assistant. Ask me anything about upcoming meetups, like 'What events are this month?' or 'Tell me about the React meetup.'" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getEventContext = () => {
    return events.map(e => 
      `- ${e.title} (${e.date} at ${e.time}): ${e.description}. Location: ${e.location}. Category: ${e.category}. ${e.attendees}/${e.maxAttendees} attending.`
    ).join('\n');
  };

  const generateResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    const eventContext = getEventContext();
    
    // Simple rule-based responses
    if (lowerInput.includes('how many') || lowerInput.includes('count')) {
      return `There are ${events.length} events in total.`;
    }
    
    if (lowerInput.includes('this month') || lowerInput.includes('upcoming') || lowerInput.includes('coming')) {
      const upcoming = events.filter(e => new Date(e.date) >= new Date()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      if (upcoming.length === 0) return "No upcoming events scheduled.";
      return `Here are the upcoming events:\n${upcoming.map(e => `• ${e.title} - ${e.date} (${e.attendees} attending)`).join('\n')}`;
    }
    
    if (lowerInput.includes('technology') || lowerInput.includes('tech')) {
      const techEvents = events.filter(e => e.category.toLowerCase().includes('technology'));
      if (techEvents.length === 0) return "No technology events found.";
      return `Technology events:\n${techEvents.map(e => `• ${e.title} on ${e.date}`).join('\n')}`;
    }
    
    if (lowerInput.includes('workshop')) {
      const workshops = events.filter(e => e.category.toLowerCase().includes('workshop'));
      if (workshops.length === 0) return "No workshops found.";
      return `Workshops:\n${workshops.map(e => `• ${e.title} on ${e.date}`).join('\n')}`;
    }
    
    if (lowerInput.includes('networking')) {
      const networking = events.filter(e => e.category.toLowerCase().includes('networking'));
      if (networking.length === 0) return "No networking events found.";
      return `Networking events:\n${networking.map(e => `• ${e.title} on ${e.date}`).join('\n')}`;
    }
    
    if (lowerInput.includes('where') || lowerInput.includes('location')) {
      return `Event locations:\n${events.map(e => `• ${e.title}: ${e.location}`).join('\n')}`;
    }
    
    if (lowerInput.includes('when') || lowerInput.includes('date') || lowerInput.includes('time')) {
      return `Event dates:\n${events.map(e => `• ${e.title}: ${e.date} at ${e.time}`).join('\n')}`;
    }
    
    // Search for specific event names
    for (const event of events) {
      if (lowerInput.includes(event.title.toLowerCase())) {
        return `${event.title}\n📅 ${event.date} at ${event.time}\n📍 ${event.location}\n👥 ${event.attendees}/${event.maxAttendees} attending\n\n${event.description}`;
      }
    }
    
    // Most full events
    if (lowerInput.includes('full') || lowerInput.includes('sold out')) {
      const fullEvents = events.filter(e => e.attendees >= e.maxAttendees);
      if (fullEvents.length === 0) return "No events are currently full.";
      return `These events are almost full:\n${fullEvents.map(e => `• ${e.title} (${e.attendees}/${e.maxAttendees})`).join('\n')}`;
    }
    
    // Default - list all events
    return `Here are all events:\n${events.map(e => `• ${e.title} - ${e.date}, ${e.location}`).join('\n')}\n\nAsk me about specific events, dates, locations, or categories!`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    
    // Simulate AI processing delay
    setTimeout(() => {
      const response = generateResponse(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsLoading(false);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  if (!isOpen) {
    return (
      <Button
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setIsOpen(true)}
      >
        <Sparkles className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 md:w-96 shadow-xl z-50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Event Assistant</CardTitle>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-64 overflow-y-auto space-y-3 mb-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Ask about events..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button size="icon" onClick={handleSend} disabled={isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
