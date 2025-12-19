import { RecaptchaVerifier } from 'firebase/auth';
import type { ComponentType, SVGProps } from 'react';

declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
    SpeechRecognition?: typeof SpeechRecognition;
    webkitSpeechRecognition?: typeof SpeechRecognition;
  }
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_GEMINI_LIVE_API_KEY?: string;
  readonly VITE_YOUTUBE_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Icon typings for react-icons packages (fallback for bundler TS resolution)
type ReactIconComponent = ComponentType<{
  size?: string | number;
  color?: string;
  className?: string;
  title?: string;
} & SVGProps<SVGSVGElement>>;

declare module 'react-icons/io5' {
  export const IoChevronBackOutline: ReactIconComponent;
}

declare module 'react-icons/md' {
  export const MdSignalCellularAlt1Bar: ReactIconComponent;
  export const MdSignalCellularAlt2Bar: ReactIconComponent;
  export const MdSignalCellularAlt: ReactIconComponent;
}

declare module 'react-icons/hi2' {
  export const HiOutlineCamera: ReactIconComponent;
}

declare module 'react-icons/lu' {
  export const LuLogOut: ReactIconComponent;
}

// Speech recognition typings (loosely defined to avoid TS errors in browsers without support)
type SpeechRecognition = any;
type SpeechRecognitionEvent = any;
type SpeechRecognitionErrorEvent = any;

export {};