
export type SongLength = 'Short' | 'Medium' | 'Full';
export type VocalType = 'Male' | 'Female' | 'Duet' | 'No Vocals';
export type Tempo = 'Slow' | 'Moderate' | 'Fast' | 'Hyper';
export type MusicalEra = 'Ancient/Folk' | 'Classical' | '60s' | '70s' | '80s' | '90s' | '00s' | 'Modern' | 'Futuristic' | 'Cyberpunk';

export interface SongData {
  id: string;
  style: string;
  genre: string;
  length: SongLength;
  vocalType?: VocalType;
  tempo?: Tempo;
  era?: MusicalEra;
  sunoPrompt: string;
  lyrics: string;
  styleTags: string[]; 
  seoTitle?: string;
  seoTitleSuggestions?: string[];
  status: 'draft' | 'processing' | 'completed' | 'error';
}

export interface PromptResponse {
  sunoPrompt: string;
  lyrics: string;
  seoTitle: string;
  seoTitleSuggestions: string[];
  styleTags: string[];
}
