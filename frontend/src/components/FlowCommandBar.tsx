import React, { useState, useEffect, useRef } from 'react';
import type { Task, NavView, Priority } from '../types';

interface FlowCommandBarProps {
  tasks: Task[];
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => Promise<void> | void;
  onToggleTask: (taskId: string) => Promise<void> | void;
  onDeleteTask: (taskId: string) => Promise<void> | void;
}

interface ActionResult {
  success: boolean;
  message: string;
}

export const FlowCommandBar: React.FC<FlowCommandBarProps> = ({
  tasks,
  onNavigate,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [lastResult, setLastResult] = useState<ActionResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Global Ctrl+K / Cmd+K shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setLastResult(null);
    } else {
      if (isListening && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        setIsListening(false);
      }
    }
  }, [isOpen]);

  // Speech Recognition setup (Web Speech API as seamless fallback/companion for Wispr Flow)
  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setLastResult({
        success: false,
        message: 'Browser speech not available. Please dictate directly using your Wispr Flow desktop app!',
      });
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setLastResult(null);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setPrompt(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  // Helper to parse dates like "tomorrow", "today", "next friday", etc.
  const parseDateFromPrompt = (text: string): { dateStr: string; cleanedText: string } => {
    const today = new Date();
    let cleaned = text;

    // Check "tomorrow"
    if (/\btomorrow\b/i.test(cleaned)) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      cleaned = cleaned.replace(/\b(due\s+)?tomorrow\b/gi, '').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // Check "today" / "tonight"
    if (/\b(today|tonight)\b/i.test(cleaned)) {
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      cleaned = cleaned.replace(/\b(due\s+)?(today|tonight)\b/gi, '').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // Check explicit YYYY-MM-DD
    const isoMatch = cleaned.match(/\b\d{4}-\d{2}-\d{2}\b/);
    if (isoMatch) {
      cleaned = cleaned.replace(isoMatch[0], '').trim();
      return { dateStr: isoMatch[0], cleanedText: cleaned };
    }

    // Check weekday (e.g., "due Friday", "on Monday")
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
      const regex = new RegExp(`\\b(due\\s+|on\\s+)?${days[i]}\\b`, 'i');
      if (regex.test(cleaned)) {
        const targetDay = i;
        const currentDay = today.getDay();
        let diff = targetDay - currentDay;
        if (diff <= 0) diff += 7; // next occurrence
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + diff);
        const yyyy = targetDate.getFullYear();
        const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
        const dd = String(targetDate.getDate()).padStart(2, '0');
        cleaned = cleaned.replace(regex, '').trim();
        return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
      }
    }

    return { dateStr: '', cleanedText: cleaned };
  };

  // Helper to parse times like "at 5pm", "at 10:30 am", "at 17:00"
  const parseTimeFromPrompt = (text: string): { timeStr: string; cleanedText: string } => {
    let cleaned = text;
    const timeRegex = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i;
    const match = cleaned.match(timeRegex);

    if (match && (match[3] || match[2] || cleaned.toLowerCase().includes('at '))) {
      let hours = parseInt(match[1], 10);
      const minutes = match[2] ? match[2] : '00';
      const meridian = match[3] ? match[3].toUpperCase() : '';

      if (meridian === 'PM' && hours < 12) hours += 12;
      if (meridian === 'AM' && hours === 12) hours = 0;

      // Format as "5:00 PM"
      const displayHours = hours % 12 || 12;
      const displayMeridian = hours >= 12 ? 'PM' : 'AM';
      const formattedTime = `${displayHours}:${minutes} ${displayMeridian}`;

      cleaned = cleaned.replace(match[0], '').trim();
      return { timeStr: formattedTime, cleanedText: cleaned };
    }

    return { timeStr: '', cleanedText: cleaned };
  };

  // Core Natural Language Prompt Interpreter
  const executePrompt = async () => {
    const raw = prompt.trim();
    if (!raw) return;

    const lower = raw.toLowerCase();

    // -------------------------------------------------------------
    // 1. Navigation Commands
    // -------------------------------------------------------------
    if (
      lower.includes('go to activity') ||
      lower.includes('show activity') ||
      lower.includes('open activity') ||
      lower.includes('view heatmap') ||
      lower.includes('show heatmap') ||
      lower.includes('heatmap')
    ) {
      onNavigate('calendar');
      setLastResult({ success: true, message: 'Switched to Activity Heatmap view' });
      setPrompt('');
      return;
    }

    if (
      lower.includes('go to tasks') ||
      lower.includes('show tasks') ||
      lower.includes('open tasks') ||
      lower.includes('view tasks') ||
      lower.includes('my tasks')
    ) {
      onNavigate('tasks');
      setLastResult({ success: true, message: 'Switched to Tasks view' });
      setPrompt('');
      return;
    }

    if (
      lower.includes('go to dashboard') ||
      lower.includes('show dashboard') ||
      lower.includes('open dashboard') ||
      lower.includes('home')
    ) {
      onNavigate('dashboard');
      setLastResult({ success: true, message: 'Switched to Dashboard view' });
      setPrompt('');
      return;
    }

    // -------------------------------------------------------------
    // 2. Complete / Check Off Task Commands
    // -------------------------------------------------------------
    if (
      lower.startsWith('complete') ||
      lower.startsWith('finish') ||
      lower.startsWith('done with') ||
      lower.startsWith('check off') ||
      lower.includes('mark as done') ||
      lower.includes('mark as completed')
    ) {
      // Extract target query
      let targetQuery = raw
        .replace(/^complete(\s+task)?/i, '')
        .replace(/^finish(\s+task)?/i, '')
        .replace(/^done\s+with(\s+task)?/i, '')
        .replace(/^check\s+off(\s+task)?/i, '')
        .replace(/mark\s+/i, '')
        .replace(/as\s+(done|completed)/i, '')
        .trim();

      const matched = tasks.find(
        (t) =>
          t.title.toLowerCase().includes(targetQuery.toLowerCase()) ||
          targetQuery.toLowerCase().includes(t.title.toLowerCase())
      );

      if (matched) {
        await onToggleTask(matched.id);
        setLastResult({
          success: true,
          message: `Updated status for task: "${matched.title}"`,
        });
        setPrompt('');
        return;
      } else {
        setLastResult({
          success: false,
          message: `Could not find task matching "${targetQuery}"`,
        });
        return;
      }
    }

    // -------------------------------------------------------------
    // 3. Delete / Remove Task Commands
    // -------------------------------------------------------------
    if (lower.startsWith('delete') || lower.startsWith('remove')) {
      let targetQuery = raw
        .replace(/^delete(\s+task)?/i, '')
        .replace(/^remove(\s+task)?/i, '')
        .trim();

      const matched = tasks.find(
        (t) =>
          t.title.toLowerCase().includes(targetQuery.toLowerCase()) ||
          targetQuery.toLowerCase().includes(t.title.toLowerCase())
      );

      if (matched) {
        await onDeleteTask(matched.id);
        setLastResult({
          success: true,
          message: `Deleted task: "${matched.title}"`,
        });
        setPrompt('');
        return;
      } else {
        setLastResult({
          success: false,
          message: `Could not find task matching "${targetQuery}" to delete`,
        });
        return;
      }
    }

    // -------------------------------------------------------------
    // 4. Create / Add Task Commands (or default intent)
    // -------------------------------------------------------------
    // Extract Priority
    let priority: Priority = 'medium';
    let processed = raw;

    if (/\b(high\s+priority|priority\s+high|urgent)\b/i.test(processed)) {
      priority = 'high';
      processed = processed.replace(/\b(high\s+priority|priority\s+high|urgent)\b/gi, '').trim();
    } else if (/\b(low\s+priority|priority\s+low)\b/i.test(processed)) {
      priority = 'low';
      processed = processed.replace(/\b(low\s+priority|priority\s+low)\b/gi, '').trim();
    } else if (/\b(medium\s+priority|priority\s+medium)\b/i.test(processed)) {
      priority = 'medium';
      processed = processed.replace(/\b(medium\s+priority|priority\s+medium)\b/gi, '').trim();
    }

    // Extract Date
    const { dateStr, cleanedText: textAfterDate } = parseDateFromPrompt(processed);
    processed = textAfterDate;

    // Extract Time
    const { timeStr, cleanedText: textAfterTime } = parseTimeFromPrompt(processed);
    processed = textAfterTime;

    // Clean title prefixes
    let title = processed
      .replace(/^(add\s+a\s+new\s+task\s+to|add\s+task\s+to|add\s+task|create\s+a\s+task\s+to|create\s+task|new\s+task|remind\s+me\s+to|schedule)/i, '')
      .replace(/^[\s,;:-]+/, '')
      .trim();

    // Capitalize first letter
    if (title.length > 0) {
      title = title.charAt(0).toUpperCase() + title.slice(1);
    }

    if (!title) {
      setLastResult({
        success: false,
        message: 'Could not extract task title. Try: "Add high priority task Study OS tomorrow at 5pm"',
      });
      return;
    }

    // Determine if due today
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isDueToday = dateStr === todayIso;

    await onAddTask({
      title,
      priority,
      dueDate: dateStr,
      dueTime: timeStr,
      isToday: isDueToday,
      subjectId: 'general',
      type: 'task',
    });

    setLastResult({
      success: true,
      message: `Created task: "${title}" [${priority.toUpperCase()}]${dateStr ? ` · Due: ${dateStr}` : ''}${timeStr ? ` ${timeStr}` : ''}`,
    });
    setPrompt('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executePrompt();
    }
  };

  return (
    <>
      {/* 1. Header Trigger Bar */}
      <div
        className="flow-prompt-trigger"
        onClick={() => setIsOpen(true)}
        role="button"
        tabIndex={0}
        aria-label="Open Wispr Flow Command Palette"
      >
        <div className="flow-trigger-badge">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span>FLOW</span>
        </div>
        <span className="flow-trigger-placeholder">
          Prompt with Wispr Flow...
        </span>
        <span className="flow-trigger-shortcut">Ctrl K</span>
      </div>

      {/* 2. Command Palette Modal */}
      {isOpen && (
        <div className="flow-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="flow-modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Header info */}
            <div className="flow-modal-header">
              <div className="flow-modal-title-row">
                <div className="flow-badge-glow">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  <span>WISPR FLOW PROMPT</span>
                </div>
                <span className="flow-modal-hint">Speak or type your command</span>
              </div>
              <button
                type="button"
                className="flow-modal-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close prompt bar"
              >
                ✕
              </button>
            </div>

            {/* Input Bar with Voice Toggle */}
            <div className={`flow-input-wrapper ${isListening ? 'flow-input-wrapper--listening' : ''}`}>
              <button
                type="button"
                className={`flow-mic-btn ${isListening ? 'flow-mic-btn--active' : ''}`}
                onClick={toggleListening}
                title={isListening ? 'Stop listening' : 'Start voice dictation (or use Wispr Flow)'}
              >
                {isListening ? (
                  <div className="flow-soundwave">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" x2="12" y1="19" y2="22" />
                  </svg>
                )}
              </button>

              <input
                ref={inputRef}
                type="text"
                className="flow-prompt-input"
                placeholder={
                  isListening
                    ? 'Listening... Speak your prompt now...'
                    : 'Dictate with Wispr Flow or type... (Press Enter to execute)'
                }
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
              />

              {prompt.length > 0 && (
                <button
                  type="button"
                  className="flow-submit-btn"
                  onClick={executePrompt}
                  aria-label="Execute prompt"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              )}
            </div>

            {/* Action Feedback Result */}
            {lastResult && (
              <div
                className={`flow-result-banner ${
                  lastResult.success ? 'flow-result-banner--success' : 'flow-result-banner--error'
                }`}
              >
                <span className="flow-result-icon">{lastResult.success ? '✓' : '⚠'}</span>
                <span className="flow-result-text">{lastResult.message}</span>
              </div>
            )}

            {/* Quick Prompt Suggestion Chips */}
            <div className="flow-suggestions-section">
              <span className="flow-suggestions-label">TRY SPEAKING OR CLICKING:</span>
              <div className="flow-suggestions-list">
                {[
                  'Add high priority task Review Architecture due tomorrow at 5pm',
                  'Add task Prepare presentation due Friday',
                  'Complete task Solve DS',
                  'Go to Activity',
                  'Go to Dashboard',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="flow-suggestion-chip"
                    onClick={() => {
                      setPrompt(sample);
                      inputRef.current?.focus();
                    }}
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </div>

            {/* Footer tips */}
            <div className="flow-modal-footer">
              <span>Tip: Press your <strong>Wispr Flow</strong> hotkey anytime with the prompt focused to dictate at 3x speed.</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

