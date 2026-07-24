export type MediaFormat = 'mp3' | 'mp4';
export type Quality = '320kbps' | '256kbps' | '128kbps' | '1080p' | '720p' | '480p';
export type CloudProvider = 'google_drive' | 'dropbox' | 'onedrive' | 'local';

export type ConversionStatus = 'idle' | 'fetching' | 'converting' | 'uploading' | 'completed' | 'error';

export interface ConversionState {
  url: string;
  format: MediaFormat;
  quality: Quality;
  provider: CloudProvider;
  status: ConversionStatus;
  progress: number;
  error?: string;
  metadata?: MediaMetadata;
}

export interface MediaMetadata {
  title: string;
  duration: string;
  thumbnail: string;
  size: string;
}
