import { useState } from "react";
import { Link } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Bot, Send, Sparkles, FileQuestion, Lightbulb, Clock, BookOpen, Target } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "👋 Hey there! I'm Gus, your AI learning companion. I'm here to help you learn smarter! I can:\n\n• Explain complex concepts in simple terms\n• Generate personalized quizzes\n• Create flashcards for memorization\n• Build custom study plans\n• Analyze your skill gaps\n• Recommend courses\n\nWhat would you like to work on today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");

  const quickActions = [
    { icon: Sparkles, label: "Explain a concept", prompt: "Can you explain React hooks to me?" },
    { icon: FileQuestion, label: "Generate a quiz", prompt: "Create a quiz on JavaScript arrays" },
    {
      icon: Lightbulb,
      label: "Create flashcards",
      prompt: "Make flashcards for React components",
    },
    { icon: Clock, label: "Study plan", prompt: "Help me create a study plan for learning Python" },
    {
      icon: Target,
      label: "Skill gap analysis",
      prompt: "Analyze my progress and identify skill gaps",
    },
    { icon: BookOpen, label: "Recommend courses", prompt: "Recommend courses based on my goals" },
  ];

  const conversationStarters = [
    "What are the best practices for React performance?",
    "Explain REST APIs like I'm five",
    "Create a weekly study schedule for me",
    "What should I learn after JavaScript?",
  ];

  const handleSend = (message?: string) => {
    const text = message || inputValue;
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Great question! I'd be happy to help with that. This is a simulated AI response that would provide detailed, personalized guidance on: "${text}"\n\nIn a real implementation, I would:\n1. Analyze your current progress and learning style\n2. Provide tailored explanations or resources\n3. Generate interactive content like quizzes\n4. Track your understanding and adapt\n\nWould you like me to dive deeper into any specific aspect?`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    }, 1000);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary">
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground">
                <Bot className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-semibold">Gus - AI Learning Companion</h2>
              <p className="text-sm text-muted-foreground">Always here to help you learn better</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <Avatar className="h-10 w-10 mt-1">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-6 w-6" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-[70%] rounded-2xl px-6 py-4 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs mt-2 opacity-60">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {/* Conversation Starters (shown when few messages) */}
            {messages.length <= 1 && (
              <div className="space-y-4 mt-8">
                <h3 className="text-sm font-semibold text-muted-foreground">
                  Try asking me about:
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {conversationStarters.map((starter, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="justify-start text-left h-auto py-3 px-4"
                      onClick={() => handleSend(starter)}
                    >
                      {starter}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-border bg-card p-4">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="Ask Gus anything about your learning journey..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="min-h-[80px] resize-none"
              />
              <Button size="icon" className="h-20 w-20 rounded-2xl" onClick={() => handleSend()}>
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar - Quick Actions */}
      <div className="hidden lg:block w-80 border-l border-border bg-card">
        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className="w-full justify-start gap-3 h-auto py-3"
                    onClick={() => handleSend(action.prompt)}
                  >
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="text-left">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
            <CardHeader>
              <CardTitle className="text-base">Pro Tip</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Be specific with your questions! The more context you provide, the better I can
                help you learn.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Topics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="p-2 rounded hover:bg-muted cursor-pointer">React Hooks</div>
                <div className="p-2 rounded hover:bg-muted cursor-pointer">JavaScript Arrays</div>
                <div className="p-2 rounded hover:bg-muted cursor-pointer">CSS Flexbox</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
