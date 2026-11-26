export {};

declare module '*.css';

declare global {
  interface Window {
    api?: import('./api').ApiClient;
  }

  namespace React {
    interface InputHTMLAttributes<T> {
      directory?: string;
      webkitdirectory?: string;
    }
  }
}
