
import { GoogleGenAI, Type } from "@google/genai";
import { PromptResponse, SongLength, VocalType, Tempo, MusicalEra } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateSongPromptAndLyrics = async (
  genre: string, 
  language: string, 
  mood: string,
  length: SongLength,
  vocalType: VocalType,
  tempo: Tempo,
  era: MusicalEra
): Promise<PromptResponse> => {
  const ai = getAI();
  const isYoutubeRef = genre.includes("youtube.com") || genre.includes("youtu.be");
  
  const lengthContext = {
    'Short': 'Concise structure: [Intro], [Verse], [Chorus], [Outro]. Approx 1 minute. Focused and punchy.',
    'Medium': 'Standard structure: [Intro], [Verse 1], [Chorus], [Verse 2], [Chorus], [Bridge], [Outro]. Approx 2.5 minutes.',
    'Full': 'Expansive professional script: [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Pre-Chorus], [Chorus], [Bridge], [Solo/Drop], [Breakdown], [Final Chorus], [Outro]. Maximize lyric volume to Suno\'s ~3000 character limit.'
  }[length];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a world-class Suno AI Prompt Engineer and Professional Music Producer.
    
    INPUT PARAMETERS:
    - Base Genre: ${genre}
    - Technical Era: ${era}
    - Tempo/Speed: ${tempo}
    - Vocal Character: ${vocalType}
    - Language: ${language}
    - Mood: ${mood}
    - Length Constraint: ${length}
    - Song Structure Goal: ${lengthContext}
    
    ${isYoutubeRef ? "A YouTube reference was provided. Analyze the instrumentation and energy using googleSearch if needed." : ""}

    REQUIRED OUTPUT (JSON):
    1. 'sunoPrompt': A high-fidelity technical meta-tag string for Suno's prompt field (max 200 chars). MUST include tags for ${vocalType}, ${tempo}, ${era}, and genre.
    2. 'lyrics': Professional lyrics in ${language}. Use structured tags like [Intro], [Verse], [Chorus], [Bridge], [Outro]. For 'Full' length, ensure lyrics are very detailed with multiple verses.
    3. 'seoTitle': A catchy viral-ready title.
    4. 'seoTitleSuggestions': 5 creative alternatives.
    5. 'styleTags': 50 precise engine tags (e.g., "128 BPM", "Analog Synths", "Sidechained", "F Minor", etc.).`,
    config: {
      responseMimeType: "application/json",
      tools: isYoutubeRef ? [{ googleSearch: {} }] : undefined,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sunoPrompt: { type: Type.STRING },
          lyrics: { type: Type.STRING },
          seoTitle: { type: Type.STRING },
          seoTitleSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          styleTags: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["sunoPrompt", "lyrics", "seoTitle", "seoTitleSuggestions", "styleTags"]
      }
    },
  });

  return JSON.parse(response.text);
};
