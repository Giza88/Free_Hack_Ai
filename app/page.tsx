"use client";

import { useEffect, useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [model, setModel] = useState("llama3.1:8b");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [selectedModel, setSelectedModel] = useState("");
  const [weekIndex, setWeekIndex] = useState(1);
  const [dayIndex, setDayIndex] = useState(1);
  const [notes, setNotes] = useState("");
  const [streamEnabled, setStreamEnabled] = useState(true);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>({});
  const [storageReady, setStorageReady] = useState(false);

  const recommendedModel = "llama3.1:8b";

  useEffect(() => {
    const savedModel = window.localStorage.getItem("ollama_model");
    const savedUrl = window.localStorage.getItem("ollama_url");
    const savedWeek = window.localStorage.getItem("study_week");
    const savedDay = window.localStorage.getItem("study_day");
    const savedNotes = window.localStorage.getItem("study_notes");
    const savedStream = window.localStorage.getItem("ollama_stream");

    if (savedModel) {
      setModel(savedModel);
      setSelectedModel(savedModel);
    }

    if (savedUrl) {
      setOllamaUrl(savedUrl);
    }

    if (savedWeek) {
      const parsed = Number(savedWeek);
      if (!Number.isNaN(parsed)) {
        setWeekIndex(parsed);
      }
    }

    if (savedDay) {
      const parsed = Number(savedDay);
      if (!Number.isNaN(parsed)) {
        setDayIndex(parsed);
      }
    }

    if (savedNotes) {
      setNotes(savedNotes);
    }

    if (savedStream) {
      setStreamEnabled(savedStream === "true");
    }

  }, []);

  useEffect(() => {
    const loadStorage = async () => {
      try {
        const response = await fetch("/api/storage");
        if (!response.ok) {
          throw new Error("Failed to load history");
        }
        const data = (await response.json()) as {
          sessions?: ChatSession[];
          activeSessionId?: string | null;
          completedLessons?: Record<string, boolean>;
        };
        const loadedSessions = Array.isArray(data.sessions) ? data.sessions : [];
        setSessions(loadedSessions);
        setCompletedLessons(data.completedLessons ?? {});

        if (data.activeSessionId) {
          setActiveSessionId(data.activeSessionId);
          const active = loadedSessions.find(
            (session) => session.id === data.activeSessionId
          );
          if (active) {
            setMessages(active.messages);
          }
        } else if (loadedSessions.length > 0) {
          setActiveSessionId(loadedSessions[0].id);
          setMessages(loadedSessions[0].messages);
        }
      } catch {
        setSessions([]);
      } finally {
        setStorageReady(true);
      }
    };

    loadStorage();
  }, []);

  useEffect(() => {
    window.localStorage.setItem("ollama_model", model.trim());
  }, [model]);

  useEffect(() => {
    window.localStorage.setItem("ollama_url", ollamaUrl.trim());
  }, [ollamaUrl]);

  useEffect(() => {
    window.localStorage.setItem("study_week", String(weekIndex));
  }, [weekIndex]);

  useEffect(() => {
    window.localStorage.setItem("study_day", String(dayIndex));
  }, [dayIndex]);

  useEffect(() => {
    window.localStorage.setItem("study_notes", notes);
  }, [notes]);

  useEffect(() => {
    window.localStorage.setItem("ollama_stream", String(streamEnabled));
  }, [streamEnabled]);

  useEffect(() => {
    if (!storageReady) return;
    const timeout = setTimeout(() => {
      fetch("/api/storage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessions,
          activeSessionId,
          completedLessons,
        }),
      }).catch(() => {});
    }, 400);

    return () => clearTimeout(timeout);
  }, [sessions, activeSessionId, completedLessons, storageReady]);

  useEffect(() => {
    if (!selectedModel) {
      setSelectedModel(model);
    }
  }, [model, selectedModel]);

  const dailySession = [
    {
      title: "5 min",
      detail: "Review yesterday's notes or key terms.",
    },
    {
      title: "15 min",
      detail: "New concept explained in beginner-friendly steps.",
    },
    {
      title: "8 min",
      detail: "Hands-on lab or guided walkthrough.",
    },
    {
      title: "2 min",
      detail: "Write a 3-bullet recap and next question.",
    },
  ];

  const studyPlan = [
    {
      week: 1,
      focus: "Foundations + Linux",
      days: [
        "What pentesting is + CIA triad",
        "Linux terminal basics (pwd, ls, cd)",
        "Files & permissions (chmod, chown)",
        "Processes + basic networking",
        "Review + mini quiz",
        "OverTheWire Bandit (0-3)",
        "TryHackMe: Linux Fundamentals 1",
      ],
      labs: ["OverTheWire Bandit", "TryHackMe Linux Fundamentals"],
    },
    {
      week: 2,
      focus: "Networking Basics",
      days: [
        "IPs, ports, TCP/UDP",
        "DNS + HTTP overview",
        "ping / traceroute / nslookup",
        "curl and reading headers",
        "Review + mini quiz",
        "TryHackMe: Network Fundamentals",
        "PicoCTF networking intro",
      ],
      labs: ["TryHackMe Network Fundamentals", "PicoCTF"],
    },
    {
      week: 3,
      focus: "Web Basics + OWASP Top 10",
      days: [
        "How web requests work",
        "Cookies, sessions, auth",
        "OWASP Top 10 overview",
        "XSS concept",
        "SQLi concept",
        "PortSwigger: XSS intro",
        "PortSwigger: SQLi intro",
      ],
      labs: ["PortSwigger Web Security Academy"],
    },
    {
      week: 4,
      focus: "Web Practice",
      days: [
        "CSRF + IDOR concepts",
        "File upload risks",
        "Input validation basics",
        "Auth weaknesses",
        "Review + mini quiz",
        "OWASP Juice Shop (beginner tasks)",
        "DVWA (low difficulty)",
      ],
      labs: ["OWASP Juice Shop", "DVWA"],
    },
    {
      week: 5,
      focus: "Recon & Enumeration (Lab-only)",
      days: [
        "Recon concepts",
        "Enumeration concepts",
        "Service discovery theory",
        "Reading CVEs",
        "Review + mini quiz",
        "TryHackMe: Pre Security",
        "HTB Academy: Getting Started",
      ],
      labs: ["TryHackMe", "Hack The Box Academy"],
    },
    {
      week: 6,
      focus: "Exploitation Basics",
      days: [
        "Vuln → exploit → impact",
        "Common vuln patterns",
        "Mitigation mindset",
        "Reporting basics",
        "Review + mini quiz",
        "Metasploitable2 (local VM)",
        "VulnHub beginner box",
      ],
      labs: ["Metasploitable2", "VulnHub"],
    },
    {
      week: 7,
      focus: "Reporting & Documentation",
      days: [
        "How to write findings",
        "Severity & impact",
        "Remediation write-ups",
        "OWASP Top 10 mapping",
        "Review + mini quiz",
        "Report: Juice Shop",
        "Report: DVWA",
      ],
      labs: ["Write reports from labs"],
    },
    {
      week: 8,
      focus: "Consolidation + CTF Practice",
      days: [
        "Review weak spots",
        "Review weak spots",
        "Review weak spots",
        "Review weak spots",
        "Review weak spots",
        "PicoCTF beginner set",
        "TryHackMe Complete Beginner",
      ],
      labs: ["PicoCTF", "TryHackMe"],
    },
  ];

  const quickPrompts = [
    "Start today's 30-minute beginner session.",
    "Explain today's topic in simple terms with examples.",
    "Give me a 5-question quiz on this week's topics.",
    "Summarize what I learned today in 3 bullets.",
  ];

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) {
      return;
    }

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    const trimmedModel = model.trim();
    const preferredModel = selectedModel.trim() || trimmedModel;
    const resolvedModel =
      availableModels.length > 0 && !availableModels.includes(preferredModel)
        ? availableModels[0]
        : preferredModel;

    if (resolvedModel && resolvedModel !== trimmedModel) {
      setModel(resolvedModel);
    }
    if (resolvedModel && resolvedModel !== selectedModel) {
      setSelectedModel(resolvedModel);
    }
    if (streamEnabled) {
      setMessages([...nextMessages, { role: "assistant", content: "" }]);
    } else {
      setMessages(nextMessages);
    }
    setInput("");
    setIsLoading(true);
    setError(null);
    setErrorHint(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          model: resolvedModel,
          ollamaUrl: ollamaUrl.trim(),
          stream: streamEnabled,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      if (streamEnabled) {
        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("Streaming response unavailable");
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let assistantContent = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            try {
              const chunk = JSON.parse(trimmedLine) as {
                message?: { content?: string };
                done?: boolean;
              };
              if (chunk.message?.content) {
                assistantContent += chunk.message.content;
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (!last || last.role !== "assistant") return prev;
                  updated[updated.length - 1] = {
                    ...last,
                    content: assistantContent,
                  };
                  return updated;
                });
              }
              if (chunk.done) {
                break;
              }
            } catch {
              continue;
            }
          }
        }
      } else {
        const data = (await response.json()) as { message?: string };
        const reply = data.message?.trim() || "(No response)";
        setMessages([...nextMessages, { role: "assistant", content: reply }]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Request failed";
      setError(message);
      const lower = message.toLowerCase();
      if (lower.includes("connection") || lower.includes("refused")) {
        setErrorHint("Ollama may be offline. Start it and try again.");
      } else if (lower.includes("model") || lower.includes("not found")) {
        setErrorHint("Model not found. Run: ollama pull <model>.");
      } else {
        setErrorHint(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!activeSessionId || isLoading) return;
    setSessions((prev) => {
      const now = new Date().toISOString();
      const updated = [...prev];
      const index = updated.findIndex((session) => session.id === activeSessionId);
      if (index === -1) return prev;
      updated[index] = {
        ...updated[index],
        messages,
        updatedAt: now,
      };
      return updated;
    });
  }, [messages, isLoading, activeSessionId]);

  const applyAutoModel = (models: string[]) => {
    if (models.length === 0) return;

    const preferred =
      models.find((item) => item === recommendedModel) ?? models[0];

    if (!models.includes(model)) {
      setModel(preferred);
      setSelectedModel(preferred);
    } else if (!selectedModel) {
      setSelectedModel(model);
    }
  };

  const testConnection = async () => {
    if (isTestingConnection) return;
    setIsTestingConnection(true);
    setConnectionStatus(null);

    try {
      const response = await fetch("/api/ollama", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ollamaUrl: ollamaUrl.trim() }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Connection failed");
      }

      const data = (await response.json()) as {
        models?: Array<{ name: string }>;
      };
      const models = data.models?.map((item) => item.name) ?? [];
      setAvailableModels(models);
      applyAutoModel(models);
      setConnectionStatus(
        models.length > 0
          ? `Connected. Found ${models.length} model(s).`
          : "Connected. No models found."
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Connection failed";
      setConnectionStatus(message);
      setAvailableModels([]);
    } finally {
      setIsTestingConnection(false);
    }
  };

  useEffect(() => {
    if (!ollamaUrl.trim()) return;
    void testConnection();
  }, []);

  const lessonItems = studyPlan.flatMap((week) =>
    week.days.map((topic, index) => ({
      id: `w${week.week}-d${index + 1}`,
      week: week.week,
      day: index + 1,
      topic,
      focus: week.focus,
      labs: week.labs,
    }))
  );
  const completedCount = Object.values(completedLessons).filter(Boolean).length;
  const totalCount = lessonItems.length || 1;
  const progressPercent = Math.min(
    100,
    Math.round((completedCount / totalCount) * 100)
  );

  const getLessonId = (week: number, day: number) => `w${week}-d${day}`;

  const getNextLesson = () =>
    lessonItems.find((lesson) => !completedLessons[lesson.id]) ?? null;

  const getTodayPlan = () => {
    const nextLesson = getNextLesson();
    if (!nextLesson) {
      return {
        week: weekIndex,
        day: dayIndex,
        focus: "All lessons completed",
        topic: "You're done! Reset the board to start again.",
        labs: [],
      };
    }
    return {
      week: nextLesson.week,
      day: nextLesson.day,
      focus: nextLesson.focus,
      topic: nextLesson.topic,
      labs: nextLesson.labs,
    };
  };

  const generateTodaysPrompt = () => {
    const today = getTodayPlan();
    setInput(
      `Today's session: Week ${today.week}, Day ${today.day} (${today.focus}). Topic: ${today.topic}. Please teach this in a 30-minute beginner lesson with a quick lab and recap.`
    );
  };

  const showInputAtTop = messages.length === 0;
  const inputPanel = (
    <>
      <div className="flex flex-wrap items-center gap-3 text-xs text-cyan-200/70">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={streamEnabled}
            onChange={(event) => setStreamEnabled(event.target.checked)}
            className="h-3 w-3 rounded border border-cyan-400/40 bg-[#0B0D14] text-cyan-300 focus:ring-2 focus:ring-cyan-300/70"
          />
          Streaming
        </label>
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask about today’s lesson..."
          className="flex-1 rounded-md border border-cyan-400/40 bg-[#0B0D14] px-3 py-2 text-sm text-cyan-50 shadow-[inset_0_0_12px_rgba(0,245,255,0.12)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70"
        />
        <button
          type="button"
          onClick={sendMessage}
          disabled={isLoading}
          className="rounded-md border border-cyan-400/60 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-50 shadow-[0_0_12px_rgba(0,245,255,0.25)] transition hover:border-cyan-300 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Thinking..." : "Send"}
        </button>
      </div>
    </>
  );
  const promptPanel = (
    <div className="flex flex-wrap gap-2">
      {quickPrompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => setInput(prompt)}
          className="rounded-full border border-cyan-400/40 px-3 py-1 text-xs text-cyan-200/70 transition hover:border-cyan-300 hover:text-cyan-100"
        >
          {prompt}
        </button>
      ))}
    </div>
  );

  const advanceProgress = () => {
    const today = getTodayPlan();
    const id = getLessonId(today.week, today.day);
    const nextRecord = { ...completedLessons, [id]: true };
    setCompletedLessons(nextRecord);
    const next = lessonItems.find((lesson) => !nextRecord[lesson.id]);
    if (next) {
      setWeekIndex(next.week);
      setDayIndex(next.day);
    }
  };

  const resetProgress = () => {
    setWeekIndex(1);
    setDayIndex(1);
    setCompletedLessons({});
  };

  const createNewSession = () => {
    const now = new Date().toISOString();
    const id = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id,
      title: `Session ${new Date().toLocaleDateString()}`,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(id);
    setMessages([]);
  };

  const setSessionTitle = (sessionId: string, title: string) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId ? { ...session, title } : session
      )
    );
  };

  const loadSession = (sessionId: string) => {
    const target = sessions.find((session) => session.id === sessionId);
    if (!target) return;
    setActiveSessionId(sessionId);
    setMessages(target.messages);
  };

  const deleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((session) => session.id !== sessionId);
      if (activeSessionId === sessionId) {
        if (remaining.length > 0) {
          setActiveSessionId(remaining[0].id);
          setMessages(remaining[0].messages);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      }
      return remaining;
    });
  };

  const copyNotes = async () => {
    try {
      await navigator.clipboard.writeText(notes);
    } catch {
      setError("Copy failed. Select the notes and copy manually.");
    }
  };

  const downloadNotes = () => {
    const blob = new Blob([notes], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "study-notes.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#0A0A0F] font-sans text-[#E7E7F2]"
      style={{
        backgroundImage: "url(/headingPic.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center top",
        backgroundSize: "420px",
      }}
    >
      <main className="flex min-h-screen w-full max-w-6xl flex-col gap-6 py-16 px-6">
        <header className="flex flex-col gap-2">
          <div className="relative flex items-center gap-3">
            <span className="pointer-events-none absolute -left-3 -top-2 h-12 w-52 rounded-full bg-cyan-400/30 blur-2xl" />
            <img
              src="/icon.png"
              alt="GhostWireAI logo"
              className="relative z-10 h-10 w-10 rounded-xl shadow-[0_0_14px_rgba(0,245,255,0.35)]"
            />
            <h1 className="relative z-10 text-3xl font-black tracking-[0.12em] text-[#E7E7F2] drop-shadow-[0_0_14px_rgba(0,245,255,0.35)]">
              GhostWireAI
            </h1>
          </div>
          <p className="text-[0.65rem] uppercase tracking-[0.35em] text-cyan-300/70">
            30-minute daily path into cybersecurity fundamentals.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <section className="relative flex min-h-[520px] flex-1 flex-col gap-4 overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 shadow-[0_0_18px_rgba(0,245,255,0.2)]">
            <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgba(0,245,255,0.12), transparent 60%)",
              }}
            />
            {showInputAtTop && (
              <div className="relative z-10 flex flex-col gap-3">
                {inputPanel}
                {promptPanel}
              </div>
            )}

            <div className="relative z-10 flex flex-1 flex-col gap-4 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-sm text-cyan-200/60">
                  Ask for today&apos;s lesson to get started.
                </div>
              ) : (
                messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex items-end gap-2 ${
                    message.role === "user"
                      ? "justify-end self-end"
                      : "justify-start self-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center gap-1 text-cyan-300/80">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(0,245,255,0.8)]" />
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 12"
                        className="h-3 w-4 opacity-80"
                      >
                        <path
                          d="M1 6h3l2-3 3 6 3-8 3 5h3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                  <div
                    className={`rounded-md px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      message.role === "user"
                        ? "border border-cyan-400/70 bg-[#0B0D14] text-cyan-50 shadow-[0_0_12px_rgba(0,245,255,0.25)]"
                        : "border border-fuchsia-400/40 bg-[#0F111A] text-[#E7E7F2] shadow-[0_0_10px_rgba(255,43,194,0.18)]"
                    }`}
                  >
                    {message.content}
                  </div>
                  {message.role === "user" && (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-fuchsia-300 shadow-[0_0_8px_rgba(255,43,194,0.7)]" />
                  )}
                </div>
                ))
              )}
            </div>

            {!showInputAtTop && <div className="relative z-10">{promptPanel}</div>}

            {error && (
              <div className="relative z-10 rounded-md border border-red-500/60 bg-red-950/40 px-3 py-2 text-sm text-red-200 shadow-[0_0_12px_rgba(255,90,90,0.2)]">
                <div>{error}</div>
                {errorHint && <div className="mt-2 text-xs">{errorHint}</div>}
              </div>
            )}

          {!showInputAtTop && <div className="relative z-10">{inputPanel}</div>}
          </section>

          <aside className="flex flex-col gap-4">
            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <div
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(0,245,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,43,194,0.1) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />
              <div className="relative z-10">
                <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                  STATUS
                </div>
                <h2 className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                  🧩 Conversation History
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={createNewSession}
                    className="rounded-md border border-cyan-400/40 bg-cyan-900/20 px-3 py-1 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-900/40"
                  >
                    New session
                  </button>
                </div>
                {sessions.length === 0 ? (
                  <div className="mt-3 text-xs text-cyan-200/70">
                    No saved sessions yet.
                  </div>
                ) : (
                  <div className="mt-3 flex max-h-40 flex-col gap-2 overflow-y-auto pr-2">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className={`rounded-md border px-3 py-2 text-xs ${
                          session.id === activeSessionId
                            ? "border-cyan-300 bg-cyan-300/10 text-cyan-50 shadow-[0_0_10px_rgba(0,245,255,0.25)]"
                            : "border-cyan-400/20 text-cyan-100"
                        }`}
                      >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => loadSession(session.id)}
                          className="flex items-center gap-2 truncate text-left font-semibold"
                        >
                          {session.id === activeSessionId && (
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse" />
                          )}
                          {session.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSession(session.id)}
                          className="text-[10px] text-cyan-200/60 transition hover:text-cyan-100"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="mt-1 text-[10px] text-emerald-200/60">
                        {new Date(session.updatedAt).toLocaleString()}
                      </div>
                      {session.id === activeSessionId && (
                        <div className="mt-2">
                          <input
                            value={session.title}
                            onChange={(event) =>
                              setSessionTitle(session.id, event.target.value)
                            }
                            className="w-full rounded-md border border-emerald-700/60 bg-emerald-950/60 px-2 py-1 text-[10px] text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              </div>
            </section>
            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                💻 Link Status
              </h2>
              <div className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                Model & Connection
              </div>
              <p className="mt-2 text-xs text-cyan-200/70">
                Recommended: <span className="font-semibold">llama3.1:8b</span>.
                Lower-end hardware can try{" "}
                <span className="font-semibold">qwen2.5:7b</span>.
              </p>
              <div className="mt-4 flex flex-col gap-3">
              <label className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-cyan-300/70">
                Ollama URL
              </label>
              <input
                value={ollamaUrl}
                onChange={(event) => setOllamaUrl(event.target.value)}
                placeholder="http://localhost:11434"
                className="w-full rounded-md border border-cyan-400/30 bg-[#0B0D14] px-3 py-2 text-xs text-cyan-50 shadow-[inset_0_0_10px_rgba(0,245,255,0.08)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70"
              />
              <label className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-cyan-300/70">
                Model
              </label>
              <input
                value={model}
                onChange={(event) => setModel(event.target.value)}
                placeholder="llama3.1:8b"
                className="w-full rounded-md border border-cyan-400/30 bg-[#0B0D14] px-3 py-2 text-xs text-cyan-50 shadow-[inset_0_0_10px_rgba(0,245,255,0.08)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70"
              />
                {availableModels.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <label className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-cyan-300/70">
                      Installed Models
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(event) => setSelectedModel(event.target.value)}
                      className="w-full rounded-md border border-cyan-400/30 bg-[#0B0D14] px-3 py-2 text-xs text-cyan-50 shadow-[inset_0_0_10px_rgba(0,245,255,0.08)] focus:outline-none focus:ring-2 focus:ring-cyan-300/70"
                    >
                      {availableModels.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedModel) {
                          setModel(selectedModel);
                        }
                      }}
                      className="w-fit rounded-md border border-cyan-400/40 px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300 hover:text-cyan-50"
                    >
                      Use selected model
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={testConnection}
                    disabled={isTestingConnection}
                    className="rounded-md border border-cyan-400/40 px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300 hover:text-cyan-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isTestingConnection ? "Testing..." : "Test Connection"}
                  </button>
                  <span className="text-xs text-cyan-200/60">
                    Changes save automatically.
                  </span>
                </div>
                {connectionStatus && (
                  <div className="flex items-center gap-2 rounded-md border border-cyan-400/30 bg-cyan-950/40 px-2 py-2 text-xs text-cyan-100 shadow-[0_0_10px_rgba(0,245,255,0.2)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse" />
                    <span>{connectionStatus}</span>
                  </div>
                )}
                {availableModels.length > 0 && (
                  <div className="text-xs text-cyan-200/60">
                    Installed models: {availableModels.join(", ")}
                  </div>
                )}
              </div>
            </section>

            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <div
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(0,245,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,43,194,0.1) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />
              <div className="relative z-10">
                <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                  SYS PROGRESS
                </div>
                <h2 className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                  Progress Tracker
                </h2>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-cyan-200/70">
                    <span>
                      {completedCount} / {totalCount} lessons completed
                    </span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#0B0D14]">
                    <div
                      className="relative h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-emerald-300 shadow-[0_0_10px_rgba(72,255,90,0.7)] transition-all"
                      style={{ width: `${progressPercent}%` }}
                    >
                      <span className="absolute right-0 top-0 h-full w-3 bg-cyan-200/80 blur-[6px]" />
                    </div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-cyan-200/70">
                  Week {weekIndex} · Day {dayIndex}
                </div>
                <div className="mt-2 text-sm font-semibold text-[#E7E7F2]">
                  {getTodayPlan().focus}
                </div>
                <div className="mt-1 text-xs text-cyan-200/70">
                  {getTodayPlan().topic}
                </div>
                <div className="mt-2 text-xs text-cyan-200/60">
                  Labs: {getTodayPlan().labs.join(", ")}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={generateTodaysPrompt}
                    className="rounded-md border border-cyan-400/40 bg-cyan-900/20 px-3 py-1 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-900/40"
                  >
                    Generate today&apos;s session
                  </button>
                  <button
                    type="button"
                    onClick={advanceProgress}
                    className="rounded-md border border-cyan-400/40 bg-cyan-900/20 px-3 py-1 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-900/40"
                  >
                    Mark day complete
                  </button>
                  <button
                    type="button"
                    onClick={resetProgress}
                    className="rounded-md border border-cyan-400/30 px-3 py-1 text-xs text-cyan-200/70 transition hover:border-cyan-300 hover:text-cyan-50"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </section>

            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                Training Path
              </div>
              <h2 className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                Lesson Board
              </h2>
              <div className="mt-3 flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-2">
                {lessonItems.map((lesson, index) => {
                  const isDone = completedLessons[lesson.id];
                  const showWeekDivider =
                    index === 0 || lessonItems[index - 1].week !== lesson.week;
                  return (
                    <div key={lesson.id} className="flex flex-col gap-2">
                      {showWeekDivider && (
                        <div className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.3em] text-cyan-300/70">
                          <span>Week {lesson.week}</span>
                          <span className="h-px flex-1 bg-cyan-400/30" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setCompletedLessons((prev) => ({
                            ...prev,
                            [lesson.id]: !isDone,
                          }))
                        }
                        className={`flex items-start gap-2 rounded-md border border-cyan-400/20 px-2 py-1 text-left text-xs transition ${
                          isDone
                            ? "bg-cyan-900/20 text-cyan-200/60 line-through"
                            : "bg-[#0B0D14] text-cyan-100"
                        }`}
                      >
                        <span
                          className={`text-sm ${
                            isDone
                              ? "text-emerald-300 drop-shadow-[0_0_6px_rgba(72,255,90,0.7)]"
                              : "text-cyan-300/70"
                          }`}
                        >
                          {isDone ? "✔" : "☐"}
                        </span>
                        <span>
                          Week {lesson.week} · Day {lesson.day}: {lesson.topic}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
              <h2 className="text-sm font-semibold text-black">Session Notes</h2>
              <div className="mt-3 relative">
                <div
                  className="pointer-events-none absolute -inset-2 -z-10 rounded-md bg-sky-200 shadow-md"
                  style={{ transform: "rotate(-3deg)" }}
                />
                <div
                  className="pointer-events-none absolute -inset-1 -z-10 rounded-md bg-emerald-200 shadow-md"
                  style={{ transform: "rotate(2deg)" }}
                />
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Write your notes here..."
                  rows={6}
                  className="w-full rounded-md border border-yellow-300 bg-gradient-to-br from-yellow-200 to-yellow-100 px-3 py-2 text-xs text-black shadow-lg focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyNotes}
                  className="rounded-md border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900"
                >
                  Copy notes
                </button>
                <button
                  type="button"
                  onClick={downloadNotes}
                  className="rounded-md border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900"
                >
                  Download .txt
                </button>
                <button
                  type="button"
                  onClick={() => setNotes("")}
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100"
                >
                  Delete notes
                </button>
              </div>
            </section>

            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                SYNC
              </div>
              <h2 className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                🕒 Daily 30-Minute Format
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {dailySession.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-md border border-cyan-400/20 bg-[#0B0D14] p-2"
                  >
                    <div className="text-xs font-semibold text-cyan-100">
                      {item.title}
                    </div>
                    <div className="text-xs text-cyan-200/70">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="relative overflow-hidden rounded-lg border border-cyan-400/40 bg-[#0D0F17] p-4 text-sm text-[#E7E7F2] shadow-[0_0_16px_rgba(0,245,255,0.18)]">
              <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-cyan-300/70" />
              <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                STATUS
              </div>
              <h2 className="mt-1 text-sm font-semibold text-[#E7E7F2]">
                8-Week Beginner Plan
              </h2>
              <div className="mt-3 flex max-h-[360px] flex-col gap-3 overflow-y-auto pr-2">
                {studyPlan.map((week) => (
                  <div
                    key={week.week}
                    className="rounded-md border border-cyan-400/20 bg-[#0B0D14] p-3"
                  >
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300/70">
                      Week {week.week}
                    </div>
                    <div className="text-sm font-semibold text-[#E7E7F2]">
                      {week.focus}
                    </div>
                    <ul className="mt-2 list-disc pl-4 text-xs text-cyan-200/70">
                      {week.days.map((day, index) => (
                        <li key={`${week.week}-${day}-${index}`}>{day}</li>
                      ))}
                    </ul>
                    <div className="mt-2 text-xs text-cyan-200/60">
                      Labs: {week.labs.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
