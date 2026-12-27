import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useReadingProgress } from '../lib/readingProgress';
import { RESUME, siteRoot } from '../lib/site';
import { complete, displayPath, HELP, run, type Block, type SiteMode } from '../lib/terminal';
import { NAV_ITEMS } from './nav';
import { TermDoc } from './TermDoc';
import styles from './Terminal.module.css';

interface LogEntry {
  id: number;
  cwd: string;
  line: string;
  blocks: Block[];
}

const MAX_LOG = 100;
const CHIPS = ['ls', 'cd ..', 'experience', 'projects', 'help'];

const RunContext = createContext<(line: string) => void>(() => {});

/** Runs a line in the docked terminal, as if it had been typed. */
export const useRunCommand = () => useContext(RunContext);

const MODE_KEY = 'bayan:mode';

const ModeContext = createContext<{ mode: SiteMode; setMode: (mode: SiteMode) => void }>({ mode: 'ui', setMode: () => {} });

/** The regular (`ui`, default) or terminal-only (`term`) rendering, for the switch in the header and status bar. */
export const useSiteMode = () => useContext(ModeContext);

function initialMode(): SiteMode {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'term' ? 'term' : 'ui';
  } catch {
    return 'ui';
  }
}

function Prompt({ cwd }: { cwd: string }) {
  return (
    <>
      <span className={styles.user}>bayan@web</span>:<span className={styles.cwd}>{displayPath(cwd)}</span>$
    </>
  );
}

function Output({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return <p className={styles.text}>{block.text}</p>;
    case 'error':
      return <p className={`${styles.text} ${styles.error}`}>{block.text}</p>;
    case 'help':
      return (
        <dl className={styles.help}>
          {HELP.map(({ usage, text }) => (
            <div key={usage} className={styles.helpRow}>
              <dt>{usage}</dt>
              <dd>{text}</dd>
            </div>
          ))}
          <div className={styles.helpRow}>
            <dt>keys</dt>
            <dd>tab completes · ↑↓ history · esc closes · or just click things</dd>
          </div>
        </dl>
      );
    case 'entries':
      return (
        <ul className={block.long ? styles.long : styles.short}>
          {block.entries.map((e) => (
            <li key={e.to}>
              {block.long && <span className={styles.date}>{e.date ?? '—'}</span>}
              <Link to={e.to} className={styles.entry}>
                {e.name}
              </Link>
              {block.long && e.note && <span className={styles.note}>{e.note}</span>}
            </li>
          ))}
        </ul>
      );
    case 'doc':
      return <TermDoc path={block.path} />;
  }
}

/** tmux-style window list; shows reading progress while a post is open, and the ui/term switch. */
function StatusBar({ pathname, mode, onMode }: { pathname: string; mode: SiteMode; onMode: (mode: SiteMode) => void }) {
  const progress = useReadingProgress();
  const current = pathname.split('/')[1] || 'home';
  return (
    <div className={styles.status}>
      <nav aria-label="Windows" className={styles.windows}>
        {NAV_ITEMS.map(({ key, to }, i) => (
          <Link key={key} to={to} aria-current={key === current ? 'page' : undefined}>
            {i}:{key}
            {key === current ? '*' : ''}
          </Link>
        ))}
      </nav>
      <span className={styles.right}>
        {progress !== null && <span className={styles.progress}>{progress}%</span>}
        <span className={styles.modes} role="group" aria-label="Site version">
          {(['ui', 'term'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} className={styles.mode} onClick={() => onMode(m)}>
              {m}
              {mode === m ? '*' : ''}
            </button>
          ))}
        </span>
      </span>
    </div>
  );
}

/** Wraps the routes and docks the shell under them. Typed commands and clicks both end up in its log. */
export function Terminal({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const cwd = location.pathname.replace(/\/+$/, '') || '/';

  const [mode, setModeState] = useState<SiteMode>(initialMode);
  const [value, setValue] = useState('');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [open, setOpen] = useState(false);
  /** The command equivalent of the last click, shown beside the prompt. */
  const [echo, setEcho] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const historyAt = useRef(0);
  const nextId = useRef(0);
  const lastCwd = useRef(cwd);
  const previous = useRef<string>(undefined);
  /** Route a typed command is navigating to, so it isn't logged a second time as a click. */
  const pending = useRef<string>(undefined);

  const append = useCallback((entry: Omit<LogEntry, 'id'>) => {
    const id = nextId.current++;
    setLog((l) => [...l.slice(1 - MAX_LOG), { ...entry, id }]);
  }, []);

  const modeRef = useRef(mode);
  const setMode = useCallback((next: SiteMode) => {
    modeRef.current = next;
    setModeState(next);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      // Private browsing: the choice just lasts for this visit.
    }
  }, []);

  const switchMode = useCallback(
    (next: SiteMode) => {
      setMode(next);
      if (next === 'ui') setOpen(false);
    },
    [setMode],
  );

  // Entering terminal-only mode prints the page you are on, as text.
  useEffect(() => {
    if (mode !== 'term') return;
    append({ cwd, line: `cat ${displayPath(cwd)}`, blocks: [{ kind: 'doc', path: cwd }] });
    inputRef.current?.focus({ preventScroll: true });
    // Only on the switch itself; route changes print their own doc below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const submit = useCallback(
    (raw: string) => {
      const line = raw.trim();
      if (!line) return;
      const here = lastCwd.current;
      history.current.push(line);
      historyAt.current = history.current.length;
      setEcho('');

      const result = run(line, { root: siteRoot, cwd: here, previous: previous.current, history: history.current, resume: RESUME });
      if (result.clear) {
        setLog([]);
        setOpen(false);
        return;
      }
      // In terminal-only mode, a typed navigation prints the page it lands on, too.
      const blocks =
        modeRef.current === 'term' && result.to ? [...result.blocks, { kind: 'doc', path: result.to } as Block] : result.blocks;
      append({ cwd: here, line, blocks });
      setOpen(blocks.length > 0);
      if (result.mode && result.mode !== modeRef.current) {
        setMode(result.mode);
        if (result.mode === 'ui') setOpen(false);
      }
      if (result.external) window.open(result.external, '_blank', 'noopener');
      if (result.to && result.to !== here) {
        pending.current = result.to;
        navigate(result.to);
      }
    },
    [append, navigate],
  );

  // Every route change that wasn't typed (links, back button) is logged as the `cd` it amounts to.
  useEffect(() => {
    const from = lastCwd.current;
    if (from === cwd) return;
    lastCwd.current = cwd;
    previous.current = from;
    const typed = pending.current === cwd;
    pending.current = undefined;
    if (typed) return;
    const line = `cd ${displayPath(cwd)}`;
    // In terminal-only mode, arriving somewhere prints the page as text.
    append({ cwd: from, line, blocks: modeRef.current === 'term' ? [{ kind: 'doc', path: cwd }] : [] });
    setEcho(line);
    setOpen(false);
  }, [cwd, append]);

  // Show the newest command from its first line, however long its output is.
  useLayoutEffect(() => {
    const box = outputRef.current;
    const last = box?.lastElementChild as HTMLElement | null | undefined;
    if (open && box && last) box.scrollTop = last.offsetTop - parseFloat(getComputedStyle(box).paddingTop);
  }, [log, open]);

  // Terminal-only mode reads like a terminal: keep the newest output in view.
  useLayoutEffect(() => {
    const box = termRef.current;
    if (mode === 'term' && box) box.scrollTop = box.scrollHeight;
  }, [log, mode]);

  // Start typing anywhere and it lands in the prompt.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (e.key.length !== 1 || e.key === ' ') return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')) return;
      inputRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Ready to type on the home page, except on touch, where focusing would raise the keyboard.
  useEffect(() => {
    if (lastCwd.current === '/' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(value);
    setValue('');
  };

  const recall = (step: number) => {
    const at = Math.max(0, Math.min(history.current.length, historyAt.current + step));
    historyAt.current = at;
    setValue(history.current[at] ?? '');
  };

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const ctrl = e.ctrlKey && !e.metaKey && !e.altKey;
    const { selectionStart, selectionEnd } = e.currentTarget;

    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      recall(e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key === 'Tab' && !e.shiftKey && !ctrl) {
      // Only take Tab when there is something to complete, so it still moves focus otherwise.
      const { value: next, candidates } = complete(value, { root: siteRoot, cwd });
      if (next === value && candidates.length < 2) return;
      e.preventDefault();
      setValue(next);
      if (candidates.length > 1) {
        append({ cwd, line: value, blocks: [{ kind: 'text', text: candidates.join('   ') }] });
        setOpen(true);
      }
    } else if (ctrl && e.key === 'l') {
      e.preventDefault();
      setLog([]);
      setOpen(false);
    } else if (ctrl && e.key === 'c' && selectionStart === selectionEnd && !window.getSelection()?.toString()) {
      e.preventDefault();
      setValue('');
    }
  };

  const onDockKey = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (open) {
      setOpen(false);
      inputRef.current?.focus({ preventScroll: true });
    } else {
      inputRef.current?.blur();
    }
  };

  const logList = log.map((entry) => (
    <div key={entry.id} className={styles.logEntry}>
      <p className={styles.logLine}>
        <Prompt cwd={entry.cwd} /> {entry.line}
      </p>
      {entry.blocks.map((b, i) => (
        <Output key={i} block={b} />
      ))}
    </div>
  ));

  return (
    <RunContext value={submit}>
      <ModeContext value={{ mode, setMode: switchMode }}>
        <div className={mode === 'term' ? `${styles.app} ${styles.termApp}` : styles.app}>
          {mode === 'ui' && children}

          <section aria-label="Terminal" className={mode === 'term' ? `${styles.dock} ${styles.termDock}` : styles.dock} onKeyDown={onDockKey}>
            {mode === 'term' ? (
              <div ref={termRef} role="log" aria-label="Terminal" tabIndex={0} className={styles.termMain}>
                <p className={styles.termHint}>
                  terminal-only mode — everything on this site is text here. cd around, cat a project, or type ui to go back.
                </p>
                {logList}
              </div>
            ) : (
              <div className={styles.drawer} hidden={!open}>
            <button type="button" className={styles.close} onClick={() => setOpen(false)}>
              close
            </button>
                <div ref={outputRef} role="log" aria-label="Output" tabIndex={0} className={styles.output}>
                  {logList}
                </div>
              </div>
            )}

          <div className={styles.chips}>
            {CHIPS.map((c) => (
              <button key={c} type="button" onClick={() => submit(c)}>
                {c}
              </button>
            ))}
          </div>

          <form className={styles.promptRow} onSubmit={onSubmit} autoComplete="off">
            <label htmlFor="terminal-input" className={styles.ps1}>
              <Prompt cwd={cwd} />
            </label>
            <input
              ref={inputRef}
              id="terminal-input"
              className={styles.input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onInputKey}
              aria-label={`Command, in ${displayPath(cwd)}`}
              enterKeyHint="go"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
            {echo && !value && <span className={styles.echo}>↳ {echo}</span>}
            <button type="button" className={styles.helpButton} onClick={() => submit('help')}>
              help
            </button>
          </form>

            <StatusBar pathname={cwd} mode={mode} onMode={switchMode} />
            <p role="status" className="visually-hidden">
              {displayPath(cwd)}
            </p>
          </section>
        </div>
      </ModeContext>
    </RunContext>
  );
}
