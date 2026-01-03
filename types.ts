
export type AppStep = 'upload' | 'processing' | 'result';

export interface ImageState {
  original: string | null;
  sketch: string | null;
  mimeType: string | null;
}

export interface ProcessingStatus {
  message: string;
  progress: number;
}
