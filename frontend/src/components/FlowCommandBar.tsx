import React, { useState, useEffect, useRef } from 'react';
import type { Task, NavView, Priority } from '../types';
import { api } from '../services/api';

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
  engine?: 'gemini' | 'local';
}

const MONTH_NAMES_MAP: Record<string, number> = {
  january: 1, jan: 1,
  february: 2, feb: 2,
  march: 3, mar: 3,
  april: 4, apr: 4,
  may: 5,
  june: 6, jun: 6,
  july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  october: 10, oct: 10,
  november: 11, nov: 11,
  december: 12, dec: 12,
};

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
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<ActionResult | null>(null);
  const [geminiKey, setGeminiKey] = useState<string>(() => localStorage.getItem('flow_gemini_api_key') || '');
  const [showKeySettings, setShowKeySettings] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Save API key
  const handleSaveApiKey = (key: string) => {
    setGeminiKey(key);
    if (key.trim()) {
      localStorage.setItem('flow_gemini_api_key', key.trim());
    } else {
      localStorage.removeItem('flow_gemini_api_key');
    }
    setShowKeySettings(false);
  };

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

  // Helper to parse dates in natural English
  const parseDateFromPrompt = (text: string): { dateStr: string; cleanedText: string } => {
    const today = new Date();
    let cleaned = text;

    // 1. "day after tomorrow"
    const dayAfterTomorrowRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?day\s+after\s+tomorrow\b/i;
    if (dayAfterTomorrowRegex.test(cleaned)) {
      const target = new Date(today);
      target.setDate(today.getDate() + 2);
      const yyyy = target.getFullYear();
      const mm = String(target.getMonth() + 1).padStart(2, '0');
      const dd = String(target.getDate()).padStart(2, '0');
      cleaned = cleaned.replace(dayAfterTomorrowRegex, ' ').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // 2. "tomorrow"
    const tomorrowRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?tomorrow\b/i;
    if (tomorrowRegex.test(cleaned)) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      cleaned = cleaned.replace(tomorrowRegex, ' ').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // 3. "today" / "tonight"
    const todayRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?(today|tonight)\b/i;
    if (todayRegex.test(cleaned)) {
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      cleaned = cleaned.replace(todayRegex, ' ').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // 4. "4th of November 2026", "4th of November", "4th Nov 2026", "4 November"
    const dayMonthRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?(\d{1,2})(?:st|nd|rd|th)?(?:\s+of)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)(?:[,\s]+(\d{4}))?\b/i;
    const dmyMatch = cleaned.match(dayMonthRegex);
    if (dmyMatch) {
      const dayNum = parseInt(dmyMatch[1], 10);
      const monthStr = dmyMatch[2].toLowerCase();
      const monthNum = MONTH_NAMES_MAP[monthStr];
      let yearNum = dmyMatch[3] ? parseInt(dmyMatch[3], 10) : today.getFullYear();

      if (monthNum && dayNum >= 1 && dayNum <= 31) {
        if (!dmyMatch[3]) {
          const testDate = new Date(yearNum, monthNum - 1, dayNum);
          if (testDate < today && (today.getMonth() + 1 > monthNum || (today.getMonth() + 1 === monthNum && today.getDate() > dayNum))) {
            yearNum += 1;
          }
        }
        const yyyy = yearNum;
        const mm = String(monthNum).padStart(2, '0');
        const dd = String(dayNum).padStart(2, '0');
        cleaned = cleaned.replace(dmyMatch[0], ' ').trim();
        return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
      }
    }

    // 5. "November 4th 2026", "November 4th", "Nov 4, 2026", "Nov 4"
    const monthDayRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)[.,]?\s+(\d{1,2})(?:st|nd|rd|th)?(?:[,\s]+(\d{4}))?\b/i;
    const mdyMatch = cleaned.match(monthDayRegex);
    if (mdyMatch) {
      const monthStr = mdyMatch[1].toLowerCase();
      const dayNum = parseInt(mdyMatch[2], 10);
      const monthNum = MONTH_NAMES_MAP[monthStr];
      let yearNum = mdyMatch[3] ? parseInt(mdyMatch[3], 10) : today.getFullYear();

      if (monthNum && dayNum >= 1 && dayNum <= 31) {
        if (!mdyMatch[3]) {
          const testDate = new Date(yearNum, monthNum - 1, dayNum);
          if (testDate < today && (today.getMonth() + 1 > monthNum || (today.getMonth() + 1 === monthNum && today.getDate() > dayNum))) {
            yearNum += 1;
          }
        }
        const yyyy = yearNum;
        const mm = String(monthNum).padStart(2, '0');
        const dd = String(dayNum).padStart(2, '0');
        cleaned = cleaned.replace(mdyMatch[0], ' ').trim();
        return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
      }
    }

    // 6. Explicit ISO: YYYY-MM-DD
    const isoRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?(\d{4})-(\d{1,2})-(\d{1,2})\b/i;
    const isoMatch = cleaned.match(isoRegex);
    if (isoMatch) {
      const yyyy = isoMatch[1];
      const mm = String(parseInt(isoMatch[2], 10)).padStart(2, '0');
      const dd = String(parseInt(isoMatch[3], 10)).padStart(2, '0');
      cleaned = cleaned.replace(isoMatch[0], ' ').trim();
      return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
    }

    // 7. Formats like DD/MM/YYYY or MM/DD/YYYY
    const slashRegex = /\b(?:due\s+(?:on|by|for)?\s+|on\s+|by\s+|for\s+)?(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})\b/i;
    const slashMatch = cleaned.match(slashRegex);
    if (slashMatch) {
      const p1 = parseInt(slashMatch[1], 10);
      const p2 = parseInt(slashMatch[2], 10);
      const yyyy = slashMatch[3];
      const mm = p1 > 12 ? p2 : p1;
      const dd = p1 > 12 ? p1 : p2;
      cleaned = cleaned.replace(slashMatch[0], ' ').trim();
      return { dateStr: `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`, cleanedText: cleaned };
    }

    // 8. Weekday: "due Friday", "on Monday", "next Tuesday", "this Wednesday"
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
      const regex = new RegExp(`\\b(?:(?:due(?:\\s+(?:on|by|for))?|on|by|for)\\s+)?(?:(?:next|this|coming)\\s+)?${days[i]}\\b`, 'i');
      const dayMatch = cleaned.match(regex);
      if (dayMatch) {
        const targetDay = i;
        const currentDay = today.getDay();
        let diff = targetDay - currentDay;
        if (diff <= 0) diff += 7;
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + diff);
        const yyyy = targetDate.getFullYear();
        const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
        const dd = String(targetDate.getDate()).padStart(2, '0');
        cleaned = cleaned.replace(dayMatch[0], ' ').trim();
        return { dateStr: `${yyyy}-${mm}-${dd}`, cleanedText: cleaned };
      }
    }

    return { dateStr: '', cleanedText: cleaned };
  };

  // Helper to parse times
  const parseTimeFromPrompt = (text: string): { timeStr: string; cleanedText: string } => {
    let cleaned = text;

    const noonRegex = /\b(?:at\s+|by\s+)?noon\b/i;
    if (noonRegex.test(cleaned)) {
      cleaned = cleaned.replace(noonRegex, ' ').trim();
      return { timeStr: '12:00 PM', cleanedText: cleaned };
    }

    const midnightRegex = /\b(?:at\s+|by\s+)?midnight\b/i;
    if (midnightRegex.test(cleaned)) {
      cleaned = cleaned.replace(midnightRegex, ' ').trim();
      return { timeStr: '11:59 PM', cleanedText: cleaned };
    }

    const meridianRegex = /\b(?:at\s+|by\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i;
    const match = cleaned.match(meridianRegex);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = match[2] ? match[2] : '00';
      const meridian = match[3].toUpperCase();

      if (meridian === 'PM' && hours < 12) hours += 12;
      if (meridian === 'AM' && hours === 12) hours = 0;

      const displayHours = hours % 12 || 12;
      const displayMeridian = hours >= 12 ? 'PM' : 'AM';
      cleaned = cleaned.replace(match[0], ' ').trim();
      return { timeStr: `${displayHours}:${minutes} ${displayMeridian}`, cleanedText: cleaned };
    }

    const militaryRegex = /\b(?:at\s+|by\s+)(\d{1,2}):(\d{2})\b/i;
    const milMatch = cleaned.match(militaryRegex);
    if (milMatch) {
      let hours = parseInt(milMatch[1], 10);
      const minutes = milMatch[2];
      const displayHours = hours % 12 || 12;
      const displayMeridian = hours >= 12 ? 'PM' : 'AM';
      cleaned = cleaned.replace(milMatch[0], ' ').trim();
      return { timeStr: `${displayHours}:${minutes} ${displayMeridian}`, cleanedText: cleaned };
    }

    const periodRegex = /\b(?:at\s+|by\s+)?(\d{1,2})\s*(?:o'?clock|\s+in\s+the\s+(morning|afternoon|evening|night))\b/i;
    const perMatch = cleaned.match(periodRegex);
    if (perMatch) {
      let hours = parseInt(perMatch[1], 10);
      const period = perMatch[2] ? perMatch[2].toLowerCase() : '';
      if ((period === 'afternoon' || period === 'evening' || period === 'night') && hours < 12) {
        hours += 12;
      }
      const displayHours = hours % 12 || 12;
      const displayMeridian = hours >= 12 ? 'PM' : 'AM';
      cleaned = cleaned.replace(perMatch[0], ' ').trim();
      return { timeStr: `${displayHours}:00 ${displayMeridian}`, cleanedText: cleaned };
    }

    return { timeStr: '', cleanedText: cleaned };
  };

  // Local Fast NLP Engine (Zero network, instant execution)
  const executeLocalNLP = async (raw: string): Promise<ActionResult> => {
    const lower = raw.toLowerCase();

    // 1. Navigation Commands
    if (
      lower.includes('go to activity') ||
      lower.includes('show activity') ||
      lower.includes('open activity') ||
      lower.includes('view heatmap') ||
      lower.includes('show heatmap') ||
      lower.includes('heatmap')
    ) {
      onNavigate('calendar');
      return { success: true, message: 'Switched to Activity Heatmap view' };
    }

    if (
      lower.includes('go to tasks') ||
      lower.includes('show tasks') ||
      lower.includes('open tasks') ||
      lower.includes('view tasks') ||
      lower.includes('my tasks')
    ) {
      onNavigate('tasks');
      return { success: true, message: 'Switched to Tasks view' };
    }

    if (
      lower.includes('go to dashboard') ||
      lower.includes('show dashboard') ||
      lower.includes('open dashboard') ||
      lower.includes('home')
    ) {
      onNavigate('dashboard');
      return { success: true, message: 'Switched to Dashboard view' };
    }

    // 2. Complete / Check Off Task Commands
    if (
      lower.startsWith('complete') ||
      lower.startsWith('finish') ||
      lower.startsWith('done with') ||
      lower.startsWith('check off') ||
      lower.includes('mark as done') ||
      lower.includes('mark as completed')
    ) {
      const targetQuery = raw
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
        return { success: true, message: `Marked "${matched.title}" as completed` };
      } else {
        return { success: false, message: `Could not find task matching "${targetQuery}"` };
      }
    }

    // 3. Delete / Remove Task Commands
    if (lower.startsWith('delete') || lower.startsWith('remove')) {
      const targetQuery = raw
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
        return { success: true, message: `Deleted task: "${matched.title}"` };
      } else {
        return { success: false, message: `Could not find task matching "${targetQuery}" to delete` };
      }
    }

    // 4. Create / Add Task Commands (Default Intent)
    let priority: Priority = 'medium';
    let processed = raw;

    const highRegex = /\b(high[- ]priority|priority[:\s]+(?:is\s+)?high|with\s+high\s+priority|urgent|urgently|critical|top\s+priority|asap)\b/i;
    const lowRegex = /\b(low[- ]priority|priority[:\s]+(?:is\s+)?low|with\s+low\s+priority|minor|trivial|not\s+urgent)\b/i;
    const medRegex = /\b(medium[- ]priority|priority[:\s]+(?:is\s+)?medium|normal\s+priority|moderate\s+priority)\b/i;

    if (highRegex.test(processed)) {
      priority = 'high';
      processed = processed.replace(highRegex, ' ').trim();
    } else if (lowRegex.test(processed)) {
      priority = 'low';
      processed = processed.replace(lowRegex, ' ').trim();
    } else if (medRegex.test(processed)) {
      priority = 'medium';
      processed = processed.replace(medRegex, ' ').trim();
    }

    const { dateStr, cleanedText: textAfterDate } = parseDateFromPrompt(processed);
    processed = textAfterDate;

    const { timeStr, cleanedText: textAfterTime } = parseTimeFromPrompt(processed);
    processed = textAfterTime;

    let title = '';
    const quoteMatch = processed.match(/["'“]([^"'“”]+)["'”]/);
    if (quoteMatch && quoteMatch[1].trim()) {
      title = quoteMatch[1].trim();
    } else {
      const namedMatch = processed.match(/\b(?:named|called|titled)\s+(.+)$/i);
      if (namedMatch && namedMatch[1].trim()) {
        title = namedMatch[1].trim();
      } else {
        title = processed
          .replace(/^(can\s+you\s+)?(please\s+)?(add|create|make|schedule|put|insert|set)(\s+up)?(\s+a\s+new|\s+a|\s+an)?\s+task(\s+(to|for|named|called|titled))?/i, '')
          .replace(/^(a|an)?\s*(new\s+)?task(\s+(to|for|named|called|titled))?/i, '')
          .replace(/^(remind\s+me\s+to|schedule(\s+a)?|i\s+need\s+to|i\s+have\s+to)\s+/i, '')
          .replace(/^task:\s*/i, '')
          .trim();
      }
    }

    title = title
      .replace(/\b(due\s+(on|by|at|for)?|due|by|on|for|at|with|scheduled\s+for|deadline)\s*$/i, '')
      .replace(/^[:\s,;'"“”-]+/, '')
      .replace(/[:\s,;'"“”\.-]+$/, '')
      .trim();

    if (title.length > 0) {
      title = title.charAt(0).toUpperCase() + title.slice(1);
    }

    if (!title) {
      return {
        success: false,
        message: 'Could not extract task title. Try stating the task name clearly.',
      };
    }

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

    return {
      success: true,
      message: `Created task: "${title}" [${priority.toUpperCase()}]${dateStr ? ` · Due: ${dateStr}` : ''}${timeStr ? ` ${timeStr}` : ''}`,
    };
  };

  // Primary Prompt Execution: Hybrid LLM (Gemini) with Instant Local Fallback
  const executePrompt = async () => {
    const raw = prompt.trim();
    if (!raw) return;

    setIsProcessing(true);
    setLastResult(null);

    // Try AI Engine via Backend First
    try {
      const res = await api.interpretFlowPrompt(raw, tasks, geminiKey || undefined);
      if (res && res.actions && res.actions.length > 0) {
        // Execute all actions emitted by the LLM
        for (const action of res.actions) {
          if (action.type === 'create_task' && action.task) {
            const todayIso = new Date().toISOString().split('T')[0];
            const isDueToday = action.task.dueDate === todayIso;
            await onAddTask({
              title: action.task.title,
              priority: action.task.priority,
              dueDate: action.task.dueDate || '',
              dueTime: action.task.dueTime || '',
              isToday: isDueToday,
              subjectId: 'general',
              type: 'task',
            });
          } else if (action.type === 'complete_task' && action.taskId) {
            await onToggleTask(action.taskId);
          } else if (action.type === 'delete_task' && action.taskId) {
            await onDeleteTask(action.taskId);
          } else if (action.type === 'navigate' && action.targetView) {
            onNavigate(action.targetView);
          }
        }

        setLastResult({
          success: true,
          message: res.message || 'Speech processed by Gemini AI.',
          engine: 'gemini',
        });
        setPrompt('');
        setIsProcessing(false);
        return;
      }
    } catch (err: any) {
      console.warn('Backend AI interpreter unavailable, using local NLP parser:', err?.message || err);
    }

    // Fallback: Run Fast Local Parser
    try {
      const localResult = await executeLocalNLP(raw);
      setLastResult({ ...localResult, engine: 'local' });
      if (localResult.success) {
        setPrompt('');
      }
    } catch (err: any) {
      setLastResult({
        success: false,
        message: err?.message || 'Failed to process speech command.',
        engine: 'local',
      });
    } finally {
      setIsProcessing(false);
    }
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
                <div className="flow-engine-badge">
                  {geminiKey ? (
                    <span className="engine-badge--gemini" title="Connected to Gemini Flash LLM">
                      ⚡ AI ACTIVE
                    </span>
                  ) : (
                    <span className="engine-badge--local" title="Running instant local NLP parser">
                      ⚙ LOCAL HYBRID
                    </span>
                  )}
                </div>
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
                disabled={isProcessing}
                title={isListening ? 'Stop listening' : 'Start voice dictation (or speak via Wispr Flow)'}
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
                disabled={isProcessing}
                className="flow-prompt-input"
                placeholder={
                  isProcessing
                    ? 'Interpreting speech with AI engine...'
                    : isListening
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
                  disabled={isProcessing}
                  aria-label="Execute prompt"
                >
                  {isProcessing ? (
                    <span className="flow-spinner" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  )}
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
                <span className="flow-result-tag">[{lastResult.engine === 'gemini' ? 'AI' : 'LOCAL'}]</span>
                <span className="flow-result-text">{lastResult.message}</span>
              </div>
            )}

            {/* Quick Prompt Suggestion Chips */}
            <div className="flow-suggestions-section">
              <span className="flow-suggestions-label">TRY SPEAKING OR CLICKING:</span>
              <div className="flow-suggestions-list">
                {[
                  'Assignment due 4th of November 2026',
                  'High priority task Review Architecture due tomorrow at 5pm',
                  'Finish slide deck urgent by Friday 11:59 pm',
                  'Complete task Solve DS',
                  'Go to Activity',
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

            {/* Optional Gemini API Key Drawer */}
            {showKeySettings && (
              <div className="flow-key-drawer">
                <span className="flow-key-label">Google Gemini API Key (Optional for AI Engine):</span>
                <div className="flow-key-input-row">
                  <input
                    type="password"
                    defaultValue={geminiKey}
                    placeholder="AIzaSy..."
                    className="flow-key-input"
                    id="gemini-key-input"
                  />
                  <button
                    type="button"
                    className="flow-key-save-btn"
                    onClick={() => {
                      const input = document.getElementById('gemini-key-input') as HTMLInputElement;
                      handleSaveApiKey(input?.value || '');
                    }}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="flow-key-cancel-btn"
                    onClick={() => setShowKeySettings(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Footer tips & Engine Selector */}
            <div className="flow-modal-footer">
              <span>Tip: Speak with <strong>Wispr Flow</strong> into the prompt bar.</span>
              <button
                type="button"
                className="flow-engine-toggle-btn"
                onClick={() => setShowKeySettings(!showKeySettings)}
              >
                {geminiKey ? '⚙ Key Configured' : '⚡ Connect Gemini Key'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
