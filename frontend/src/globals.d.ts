export {};

declare module '*.css';

declare global {
  interface Window {
    api?: any;
  }

  namespace React {
    interface InputHTMLAttributes<T> {
      directory?: string;
      webkitdirectory?: string;
    }
  }
}
