/**
 * The site's shell: a small virtual filesystem over the routes, and a pure
 * command interpreter. Nothing here touches the DOM; components/Terminal.tsx
 * renders the results and performs the navigation.
 */

export interface FsNode {
  /** Route path, e.g. "/projects/chess". */
  path: string;
  name: string;
  /** Shown by `ls -l` and `find`. */
  date?: string;
  note?: string;
  /** Extra text `find` matches on (tags, stack). */
  keywords?: string;
  /** External repo or homepage, opened by `repo`. */
  href?: string;
  children?: FsNode[];
}

export interface Entry {
  name: string;
  to: string;
  date?: string;
  note?: string;
}

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'error'; text: string }
  | { kind: 'entries'; entries: Entry[]; long: boolean }
  | { kind: 'help' }
  /** The terminal-only rendering of a page, printed when arriving at `path` in term mode. */
  | { kind: 'doc'; path: string };

export type SiteMode = 'ui' | 'term';

export interface ShellContext {
  root: FsNode;
  /** Current route path. */
  cwd: string;
  /** Previous route path, for `cd -`. */
  previous?: string;
  history: string[];
  /** URL of the resume PDF. */
  resume?: string;
}

export interface Result {
  blocks: Block[];
  /** Route to navigate to. */
  to?: string;
  /** External URL to open in a new tab. */
  external?: string;
  clear?: boolean;
  /** Switch the site between its regular and terminal-only rendering. */
  mode?: SiteMode;
}

export const HELP: { usage: string; text: string }[] = [
  { usage: 'ls [-l] [path]', text: 'list what is here' },
  { usage: 'cd <path>', text: 'go to a page or project: cd projects, cd recipes, cd .., cd ~, cd - (every destination is listed below)' },
  { usage: 'open <name>', text: 'open a post or project from anywhere (also: cat, less)' },
  { usage: 'find <text>', text: 'search posts and projects (also: grep)' },
  { usage: 'repo', text: "open the current project's code" },
  { usage: 'resume', text: 'open my resume (PDF)' },
  { usage: 'back', text: 'go up one level (also: q)' },
  { usage: 'pwd · whoami · history', text: 'the usual' },
  { usage: 'clear', text: 'clear the output' },
  { usage: 'term · ui', text: 'switch between the terminal-only and regular versions of this site' },
];

const COMMANDS = ['ls', 'cd', 'open', 'cat', 'less', 'find', 'grep', 'repo', 'resume', 'back', 'pwd', 'whoami', 'history', 'clear', 'help', 'term', 'ui', 'gui'];
const PATH_COMMANDS = new Set(['ls', 'cd', 'open', 'cat', 'less']);

const WHOAMI = 'bayan — software developer at TrekAI, CS student at Georgia Tech. I build AI products and the systems behind them.';

const clean = (segment: string) => segment.toLowerCase().replace(/\.mdx?$/, '');

/** "/projects/" -> ["projects"] */
const segmentsOf = (path: string) => path.split('/').filter(Boolean);

function nodeAt(root: FsNode, segments: string[]): FsNode | undefined {
  let node: FsNode | undefined = root;
  for (const s of segments) node = node?.children?.find((c) => c.name === clean(s));
  return node;
}

/** Every node except the root, depth first. */
export function allNodes(root: FsNode): FsNode[] {
  return (root.children ?? []).flatMap((c) => [c, ...allNodes(c)]);
}

/** Resolves exactly as a shell would, with no fallback. */
function resolveStrict(root: FsNode, cwd: string, input: string): FsNode | undefined {
  const absolute = /^[~/]/.test(input);
  if (/^~[^/]/.test(input)) return undefined;
  const segments = absolute ? [] : segmentsOf(cwd);
  for (const s of segmentsOf(input.replace(/^~/, ''))) {
    if (s === '.') continue;
    if (s === '..') {
      segments.pop();
      continue;
    }
    // A project reads as a directory holding one README.
    if (clean(s) === 'readme' && segments.length === 2) continue;
    segments.push(s);
  }
  return nodeAt(root, segments);
}

/** Like a shell, then by bare name from anywhere, so `cd chess` works on any page. */
export function resolvePath(root: FsNode, cwd: string, input: string): FsNode | undefined {
  const exact = resolveStrict(root, cwd, input);
  if (exact || /^[~/.]/.test(input)) return exact;
  const segments = segmentsOf(input);
  return nodeAt(root, segments) ?? (segments.length === 1 ? allNodes(root).find((n) => n.name === clean(input)) : undefined);
}

/** "/projects/chess" -> "~/projects/chess" */
export function displayPath(path: string): string {
  const segments = segmentsOf(path);
  return segments.length ? `~/${segments.join('/')}` : '~';
}

export function parentPath(path: string): string {
  return `/${segmentsOf(path).slice(0, -1).join('/')}`;
}

const toEntry = (n: FsNode): Entry => ({ name: n.children ? `${n.name}/` : n.name, to: n.path, date: n.date, note: n.note });

const error = (text: string): Result => ({ blocks: [{ kind: 'error', text }] });
const text = (value: string): Result => ({ blocks: [{ kind: 'text', text: value }] });
const goTo = (to: string): Result => ({ blocks: [], to });

function search(root: FsNode, query: string): FsNode[] {
  const terms = query.toLowerCase().split(/\s+/);
  return allNodes(root).filter((n) => {
    if (n.children) return false;
    const haystack = `${n.name} ${n.note ?? ''} ${n.keywords ?? ''}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}

function notFound(ctx: ShellContext, cmd: string, arg: string): Result {
  const near = allNodes(ctx.root).filter((n) => n.name.includes(clean(segmentsOf(arg).at(-1) ?? arg)));
  const result = error(`${cmd}: no such file or directory: ${arg}`);
  if (near.length > 0) {
    result.blocks.push({ kind: 'text', text: 'did you mean:' }, { kind: 'entries', entries: near.map(toEntry), long: false });
  }
  return result;
}

export function run(line: string, ctx: ShellContext): Result {
  const [rawCmd = '', ...args] = line.trim().split(/\s+/);
  const cmd = rawCmd.toLowerCase();
  const { root, cwd } = ctx;

  switch (cmd) {
    case '':
      return { blocks: [] };
    case 'help':
    case '?': {
      // Every page and every leaf (project, post), so `help` says where `cd` can go.
      const destinations = [
        ...(root.children ?? []),
        ...allNodes(root).filter((n) => !n.children && n.path.split('/').length > 2),
      ];
      return {
        blocks: [
          { kind: 'help' },
          { kind: 'text', text: 'you can cd to (a bare name works from anywhere):' },
          { kind: 'entries', entries: destinations.map(toEntry), long: true },
        ],
      };
    }
    case 'ls': {
      const long = args.some((a) => /^-\w*l/.test(a));
      const target = args.find((a) => !a.startsWith('-'));
      const node = target ? resolvePath(root, cwd, target) : resolveStrict(root, cwd, '.');
      if (!node) return target ? notFound(ctx, 'ls', target) : error(`ls: ${displayPath(cwd)}: no such file or directory`);
      if (node.children?.length === 0) return text(`${displayPath(node.path)} is empty`);
      const entries = node.children ? node.children.map(toEntry) : [{ ...toEntry(node), name: 'README.md' }];
      return { blocks: [{ kind: 'entries', entries, long }] };
    }
    case 'cd':
    case 'open':
    case 'cat':
    case 'less': {
      const target = args.join(' ');
      if (!target) return cmd === 'cd' ? goTo('/') : error(`usage: ${cmd} <name>`);
      if (cmd === 'cd' && target === '-') return ctx.previous ? goTo(ctx.previous) : error('cd: no previous directory');
      const node = resolvePath(root, cwd, target);
      return node ? goTo(node.path) : notFound(ctx, cmd, target);
    }
    case 'back':
    case 'q':
    case 'exit':
      return goTo(parentPath(cwd));
    case 'find':
    case 'grep': {
      const query = args.join(' ').replace(/^["']|["']$/g, '');
      if (!query) return error(`usage: ${cmd} <text>`);
      const hits = search(root, query);
      return hits.length > 0
        ? { blocks: [{ kind: 'entries', entries: hits.map(toEntry), long: true }] }
        : text(`no matches for "${query}"`);
    }
    case 'repo': {
      const node = args[0] ? resolvePath(root, cwd, args[0]) : resolveStrict(root, cwd, '.');
      if (args[0] && !node) return notFound(ctx, 'repo', args[0]);
      return node?.href ? { blocks: [{ kind: 'text', text: `opening ${node.href}` }], external: node.href } : error('repo: no public code linked here');
    }
    case 'resume':
      return ctx.resume ? { blocks: [{ kind: 'text', text: 'opening resume (PDF)' }], external: ctx.resume } : error('resume: not available');
    case 'pwd':
      return text(displayPath(cwd));
    case 'whoami':
      return text(WHOAMI);
    case 'history':
      return text(ctx.history.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join('\n') || 'no history yet');
    case 'clear':
      return { blocks: [], clear: true };
    case 'term':
      return { blocks: [{ kind: 'text', text: 'terminal-only mode. Everything is text here; type ui to go back.' }], mode: 'term' };
    case 'ui':
    case 'gui':
      return { blocks: [{ kind: 'text', text: 'regular mode. Type term for the terminal-only version.' }], mode: 'ui' };
    case 'sudo':
      return error('nice try.');
  }

  // Bare paths navigate: `projects`, `..`, `~/blog`, `home`, and the status bar's window numbers.
  if (args.length === 0) {
    if (cmd === 'home') return goTo('/');
    if (/^\d$/.test(cmd)) {
      const page = [root, ...(root.children ?? [])][Number(cmd)];
      if (page) return goTo(page.path);
    }
    const node = resolvePath(root, cwd, cmd);
    if (node) return goTo(node.path);
  }
  return error(`${rawCmd}: command not found. Type help to see what works.`);
}

function commonPrefix(values: string[]): string {
  let prefix = values[0] ?? '';
  for (const v of values) while (!v.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
}

/** Tab completion: the line extended as far as it is unambiguous, plus the candidates when it isn't. */
export function complete(line: string, ctx: Pick<ShellContext, 'root' | 'cwd'>): { value: string; candidates: string[] } {
  const match = /^(\s*\S+\s+)(\S*)$/.exec(line);
  if (!match) {
    const word = line.trimStart().toLowerCase();
    const candidates = word && !/\s/.test(word) ? COMMANDS.filter((c) => c.startsWith(word)) : [];
    if (candidates.length === 0) return { value: line, candidates };
    return { value: candidates.length === 1 ? `${candidates[0]} ` : commonPrefix(candidates), candidates };
  }

  const [, head = '', arg = ''] = match;
  if (!PATH_COMMANDS.has(head.trim().toLowerCase())) return { value: line, candidates: [] };
  if (arg === '~') return { value: `${head}~/`, candidates: ['~/'] };

  const slash = arg.lastIndexOf('/') + 1;
  const dir = arg.slice(0, slash);
  const base = arg.slice(slash).toLowerCase();
  const inDir = resolveStrict(ctx.root, ctx.cwd, dir || '.')?.children ?? [];
  let nodes = inDir.filter((n) => n.name.startsWith(base));
  if (nodes.length === 0 && !dir && base) nodes = allNodes(ctx.root).filter((n) => n.name.startsWith(base));
  if (nodes.length === 0) return { value: line, candidates: [] };

  const names = nodes.map((n) => toEntry(n).name);
  return { value: head + dir + (names.length === 1 ? names[0] : commonPrefix(names)), candidates: names };
}
