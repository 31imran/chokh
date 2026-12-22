import {create} from 'zustand';

export const STR = {
  bn: {
    home: 'হোম',
    live: 'লাইভ টিভি',
    ftp: 'FTP',
    search: 'খুঁজুন',
    mylist: 'আমার তালিকা',
    more: 'আরো',
    continue: 'দেখা চালিয়ে যান',
    trending: 'জনপ্রিয়',
    movies: 'সিনেমা',
    series: 'সিরিজ',
    play: 'চালান',
    addList: 'তালিকায় রাখুন',
    inList: 'তালিকায় আছে',
    servers: 'সার্ভার',
    settings: 'সেটিংস',
    demo: 'ডেমো ডেটা — নিজের সার্ভার যোগ করুন',
    searchPh: 'চ্যানেল, FTP সার্ভার বা সিনেমা খুঁজুন',
    browse: 'সব দেখুন',
    sources: 'সোর্স বেছে নিন',
    episodes: 'পর্বসমূহ',
  },
  en: {
    home: 'Home',
    live: 'Live TV',
    ftp: 'FTP',
    search: 'Search',
    mylist: 'My List',
    more: 'More',
    continue: 'Continue Watching',
    trending: 'Trending',
    movies: 'Movies',
    series: 'Series',
    play: 'Play',
    addList: 'Add to My List',
    inList: 'In My List',
    servers: 'Servers',
    settings: 'Settings',
    demo: 'Demo data — add your own server',
    searchPh: 'Search channels, FTP servers, or movies',
    browse: 'Browse',
    sources: 'Choose source',
    episodes: 'Episodes',
  },
} as const;

type Lang = keyof typeof STR;

function readInitialLang(): Lang {
  const stored = localStorage.getItem('lang');
  return stored === 'bn' || stored === 'en' ? stored : 'en';
}

const initialLang = readInitialLang();
if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLang;
}

interface S {
  lang: Lang;
  accent: string;
  onboarded: boolean;
  adsEnabled: boolean;
  setAdsEnabled: (v: boolean) => void;
  setLang: (l: Lang) => void;
  setAccent: (a: string) => void;
  setOnboarded: () => void;
}

export const useStore = create<S>((set) => ({
  lang: initialLang,
  accent: localStorage.getItem('accent') || '#0A84FF',
  onboarded: localStorage.getItem('onboarded') === '1',
  adsEnabled: localStorage.getItem('ads.enabled') !== '0',
  setAdsEnabled: (v) => {
    localStorage.setItem('ads.enabled', v ? '1' : '0');
    set({adsEnabled: v});
  },
  setLang: (l) => {
    localStorage.setItem('lang', l);
    if (typeof document !== 'undefined') document.documentElement.lang = l;
    set({lang: l});
  },
  setAccent: (a) => {
    localStorage.setItem('accent', a);
    document.documentElement.style.setProperty('--accent', a);
    set({accent: a});
  },
  setOnboarded: () => {
    localStorage.setItem('onboarded', '1');
    set({onboarded: true});
  },
}));

export const useT = () => STR[useStore((s) => s.lang)];
