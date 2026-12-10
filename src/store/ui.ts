import { create } from 'zustand';

export type Theme = 'dark' | 'light';
export type SceneEvent = 'arm' | 'fan' | 'mug';
export type SectionId = 'home' | 'about' | 'work' | 'lab' | 'journey' | 'contact';

const THEME_KEY = 'ss-theme';
const SOUND_KEY = 'ss-sound';

function readTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'dark' ? 'dark' : 'light';
}

function readSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

interface Toast {
  id: number;
  message: string;
}

interface UIState {
  theme: Theme;
  sound: boolean;
  activeSection: SectionId;
  paletteOpen: boolean;
  /** increments on every opening; keys a fresh dialog */
  paletteSession: number;
  loaderDone: boolean;
  sceneReady: boolean;
  heroProgress: number;
  /** floating label naming the action of the hovered 3D prop */
  sceneLabel: string | null;
  /** the monitor's power button: screen off + full-screen menu open */
  powerOff: boolean;
  /** the book-style dossier reader */
  readerOpen: boolean;
  setReaderOpen: (o: boolean) => void;
  /** the Agent Run mini-game on the terminal */
  gameOn: boolean;
  setGameOn: (o: boolean) => void;
  togglePower: (off?: boolean) => void;
  loadProgress: number;
  setLoadProgress: (p: number) => void;
  agentRuns: number;
  terminalLines: string[];
  setTerminalLines: (l: string[]) => void;
  sceneEvents: Record<SceneEvent, number>;
  trigger: (e: SceneEvent) => void;
  toasts: Toast[];
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  setActiveSection: (s: SectionId) => void;
  setPaletteOpen: (o: boolean) => void;
  setLoaderDone: () => void;
  setSceneReady: () => void;
  setHeroProgress: (p: number) => void;
  runAgent: () => void;
  toast: (message: string) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

export const useUI = create<UIState>((set, get) => ({
  theme: readTheme(),
  sound: readSound(),
  activeSection: 'home',
  paletteOpen: false,
  paletteSession: 0,
  loaderDone: false,
  sceneReady: false,
  heroProgress: 0,
  sceneLabel: null,
  powerOff: false,
  readerOpen: false,
  setReaderOpen: (readerOpen) => set({ readerOpen }),
  gameOn: false,
  setGameOn: (gameOn) => set({ gameOn }),
  togglePower: (off) => set({ powerOff: off ?? !get().powerOff }),
  loadProgress: 0,
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  agentRuns: 0,
  terminalLines: [],
  setTerminalLines: (terminalLines) => set({ terminalLines }),
  sceneEvents: { arm: 0, fan: 0, mug: 0 },
  trigger: (e) => set({ sceneEvents: { ...get().sceneEvents, [e]: get().sceneEvents[e] + 1 } }),
  toasts: [],
  setTheme: (theme) => {
    if (theme === get().theme) return;
    const root = document.documentElement;
    root.classList.add('theme-anim');
    root.setAttribute('data-theme', theme);
    window.setTimeout(() => root.classList.remove('theme-anim'), 650);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage unavailable */
    }
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
  toggleSound: () => {
    const sound = !get().sound;
    try {
      localStorage.setItem(SOUND_KEY, sound ? 'on' : 'off');
    } catch {
      /* storage unavailable */
    }
    set({ sound });
  },
  setActiveSection: (activeSection) => set({ activeSection }),
  setPaletteOpen: (paletteOpen) =>
    set(
      paletteOpen && !get().paletteOpen
        ? { paletteOpen, paletteSession: get().paletteSession + 1 }
        : { paletteOpen },
    ),
  setLoaderDone: () => set({ loaderDone: true }),
  setSceneReady: () => set({ sceneReady: true }),
  setHeroProgress: (heroProgress) => set({ heroProgress }),
  runAgent: () => set({ agentRuns: get().agentRuns + 1 }),
  toast: (message) => {
    const id = ++toastId;
    set({ toasts: [...get().toasts, { id, message }] });
    window.setTimeout(() => get().dismissToast(id), 2800);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
