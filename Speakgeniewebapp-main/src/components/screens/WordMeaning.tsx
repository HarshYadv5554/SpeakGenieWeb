import React, { useEffect, useRef, useState } from 'react';
import { Search, Mic, MicOff, Volume2, Sparkles, BookOpen, RefreshCw, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { fetchWordInfo, getRandomDiscoveryWords, getDifficultyDescription, type WordInfo, type DifficultyLevel } from '../../services/wordDictionaryService';
import { SpeechRecognitionService } from '../../src support/services/speechRecognition';
import { TextToSpeechService } from '../../src support/services/textToSpeech';

interface WordMeaningProps {
  onBack: () => void;
  onOpenSettings?: () => void;
}

type AccentType = 'indian' | 'american' | 'british';

const WordMeaning: React.FC<WordMeaningProps> = ({ onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [wordInfo, setWordInfo] = useState<WordInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [selectedAccent, setSelectedAccent] = useState<AccentType>('indian');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showAccentDropdown, setShowAccentDropdown] = useState(false);
  const [showDiscoveryWords, setShowDiscoveryWords] = useState(false);
  const [discoveryWords, setDiscoveryWords] = useState<string[]>([]);
  const [recentWords, setRecentWords] = useState<string[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('medium');
  
  const speechRecognition = useRef(new SpeechRecognitionService());
  const ttsService = useRef(new TextToSpeechService());
  const contentRef = useRef<HTMLDivElement>(null);

  // Load recent words from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('sg_recent_words');
    if (stored) {
      try {
        setRecentWords(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading recent words:', e);
      }
    }
  }, []);

  // Load discovery words based on difficulty
  useEffect(() => {
    setDiscoveryWords(getRandomDiscoveryWords(selectedDifficulty, 6));
  }, [selectedDifficulty]);

  // Save word to recent words
  const saveToRecent = (word: string) => {
    const updated = [word, ...recentWords.filter(w => w.toLowerCase() !== word.toLowerCase())].slice(0, 10);
    setRecentWords(updated);
    localStorage.setItem('sg_recent_words', JSON.stringify(updated));
  };

  // Fetch word information
  const handleSearch = async (word?: string) => {
    const wordToSearch = word || searchQuery.trim();
    if (!wordToSearch) return;

    setIsLoading(true);
    setError(null);
    setWordInfo(null);

    try {
      const info = await fetchWordInfo(wordToSearch);
      if (info) {
        setWordInfo(info);
        saveToRecent(wordToSearch);
        setSearchQuery('');
    } else {
        setError(`Word "${wordToSearch}" not found. Please try another word.`);
      }
    } catch (err) {
      setError('Failed to fetch word information. Please try again.');
      console.error('Error fetching word info:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle voice input
  const handleVoiceInput = async () => {
    if (!speechRecognition.current.isSupported()) {
      setError('Speech recognition is not supported in your browser');
      return;
    }

    if (isListening) {
      speechRecognition.current.stopListening();
      setIsListening(false);
      return;
    }

    try {
      setIsListening(true);
      setError(null);
      const transcript = await speechRecognition.current.startListening();
      if (transcript.trim()) {
        setSearchQuery(transcript.trim());
        await handleSearch(transcript.trim());
      }
    } catch (err) {
      console.error('Speech recognition error:', err);
      setError('Could not recognize speech. Please try again.');
    } finally {
      setIsListening(false);
    }
  };

  // Handle TTS for word pronunciation
  const handlePronounceWord = async () => {
    if (!wordInfo) return;
    
    setIsSpeaking(true);
    try {
      await ttsService.current.speak(wordInfo.word, selectedAccent);
    } catch (err) {
      console.error('TTS error:', err);
    } finally {
      setIsSpeaking(false);
    }
  };

  // Handle TTS for sentence/example
  const handlePronounceSentence = async (sentence: string) => {
    setIsSpeaking(true);
    try {
      await ttsService.current.speak(sentence, selectedAccent);
    } catch (err) {
      console.error('TTS error:', err);
    } finally {
      setIsSpeaking(false);
    }
  };

  // Scroll to top when word info loads
  useEffect(() => {
    if (wordInfo && contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [wordInfo]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (isListening) {
        speechRecognition.current.stopListening();
      }
      ttsService.current.stop();
    };
  }, [isListening]);

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800 w-full transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
          aria-label="Back to Learn Screen"
        >
          <IoChevronBackOutline size={20} />
        </button>

        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Word Meaning</h1>
        </div>

        <div className="w-10 h-10" /> {/* Spacer to center the title */}
      </div>

      {/* Search Section */}
      <div className="px-4 py-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Type a word or use voice..."
              className="w-full pl-10 pr-12 py-3 text-base border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400"
              />
              <button
              onClick={() => handleSearch()}
              disabled={!searchQuery.trim() || isLoading}
              className="absolute inset-y-0 right-0 pr-3 flex items-center disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 text-green-600 animate-spin" />
              ) : (
                <Search className="h-5 w-5 text-green-600" />
              )}
              </button>
          </div>

          <button
            onClick={handleVoiceInput}
            disabled={!speechRecognition.current.isSupported()}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-green-500 text-white hover:bg-green-600'
            } disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
        </div>

        {/* Accent Selector */}
        <div className="mt-3 flex items-center justify-between">
          <div className="relative">
            <button
              onClick={() => setShowAccentDropdown(!showAccentDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span className="capitalize">{selectedAccent}</span>
              {showAccentDropdown ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {showAccentDropdown && (
              <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 min-w-[120px]">
                {(['indian', 'american', 'british'] as AccentType[]).map((accent) => (
                  <button
                    key={accent}
                    onClick={() => {
                      setSelectedAccent(accent);
                      setShowAccentDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg ${
                      selectedAccent === accent ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : ''
                    }`}
                  >
                    {accent.charAt(0).toUpperCase() + accent.slice(1)}
                  </button>
                ))}
        </div>
      )}
          </div>

          {/* Discovery Words Toggle */}
          <button
            onClick={() => setShowDiscoveryWords(!showDiscoveryWords)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>Discover</span>
          </button>
              </div>

        {/* Discovery Words with Difficulty Levels */}
        {showDiscoveryWords && (
          <div className="mt-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
            {/* Difficulty Level Selector */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Choose Difficulty Level:</p>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((level) => {
                  const colorMap = {
                    easy: 'bg-green-500 hover:bg-green-600 text-white',
                    medium: 'bg-yellow-500 hover:bg-yellow-600 text-white',
                    hard: 'bg-red-500 hover:bg-red-600 text-white'
                  };
                  const selectedColorMap = {
                    easy: 'ring-2 ring-green-300 ring-offset-2',
                    medium: 'ring-2 ring-yellow-300 ring-offset-2',
                    hard: 'ring-2 ring-red-300 ring-offset-2'
                  };
                  
                  return (
                    <button
                      key={level}
                      onClick={() => setSelectedDifficulty(level)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition-all shadow-md ${
                        colorMap[level]
                      } ${selectedDifficulty === level ? selectedColorMap[level] : 'opacity-80'}`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="capitalize">{level}</span>
                        <span className="text-xs opacity-90">
                          {level === 'easy' ? '⭐' : level === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 text-center">
                {getDifficultyDescription(selectedDifficulty)}
              </p>
            </div>

            {/* Word Suggestions */}
            <div>
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Try these {selectedDifficulty} words:
              </p>
              <div className="flex flex-wrap gap-2">
                {discoveryWords.map((word) => (
                  <button
                    key={word}
                    onClick={() => handleSearch(word)}
                    className="px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-green-100 dark:hover:bg-green-900/30 hover:text-green-700 dark:hover:text-green-400 transition-colors shadow-sm hover:scale-105"
                  >
                    {word}
                  </button>
                ))}
                <button
                  onClick={() => setDiscoveryWords(getRandomDiscoveryWords(selectedDifficulty, 6))}
                  className="px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-purple-100 dark:hover:bg-purple-900/30 hover:text-purple-700 dark:hover:text-purple-400 transition-colors shadow-sm flex items-center gap-1"
                  title="Get new words"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>More</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Recent Words */}
        {recentWords.length > 0 && !wordInfo && (
          <div className="mt-3">
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Recent:</p>
            <div className="flex flex-wrap gap-2">
              {recentWords.slice(0, 5).map((word) => (
                <button
                  key={word}
                  onClick={() => handleSearch(word)}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div ref={contentRef} className="flex-1 overflow-y-auto px-4 py-4" style={{ paddingBottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom)))' }}>
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-green-600 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Looking up word...</p>
          </div>
        )}

        {/* Word Information */}
        {wordInfo && !isLoading && (
          <div className="space-y-4">
            {/* Word Header */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 shadow-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h2 className="text-3xl font-bold text-white">{wordInfo.word}</h2>
                    <button
                      onClick={handlePronounceWord}
                      disabled={isSpeaking}
                      className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all disabled:opacity-50 flex-shrink-0"
                    >
                      {isSpeaking ? (
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-white" />
                      )}
                    </button>
                  </div>
                  {wordInfo.phonetic && (
                    <p className="text-green-100 text-lg font-medium">{wordInfo.phonetic}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {wordInfo.grammarInfo?.partOfSpeech && (
                      <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-white text-sm font-medium">
                        {wordInfo.grammarInfo.partOfSpeech}
                      </span>
                    )}
                    {/* Difficulty Estimate Badge */}
                    {(() => {
                      const wordLength = wordInfo.word.length;
                      const hasComplexSounds = /[aeiou]{2,}|[^aeiou]{3,}/i.test(wordInfo.word);
                      const isRare = wordInfo.synonyms.length < 3;
                      
                      let estimatedDifficulty: DifficultyLevel = 'medium';
                      if (wordLength <= 5 && !hasComplexSounds && !isRare) {
                        estimatedDifficulty = 'easy';
                      } else if (wordLength > 8 || hasComplexSounds || isRare) {
                        estimatedDifficulty = 'hard';
                      }
                      
                      const colorMap = {
                        easy: 'bg-green-400/30 text-green-100 border-green-300/50',
                        medium: 'bg-yellow-400/30 text-yellow-100 border-yellow-300/50',
                        hard: 'bg-red-400/30 text-red-100 border-red-300/50'
                      };
                      
                      return (
                        <span className={`inline-block px-3 py-1 rounded-full text-white text-xs font-semibold border ${colorMap[estimatedDifficulty]}`}>
                          {estimatedDifficulty === 'easy' ? '⭐ Easy' : estimatedDifficulty === 'medium' ? '⭐⭐ Medium' : '⭐⭐⭐ Hard'}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Definitions */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                Definitions
              </h3>
              <div className="space-y-4">
                {wordInfo.definitions.map((def, idx) => (
                  <div key={idx} className="border-l-4 border-green-500 pl-4">
                    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      {def.partOfSpeech}
                    </p>
                    <p className="text-gray-800 dark:text-gray-200 mb-2 leading-relaxed">
                      {def.definition}
                    </p>
                    {def.example && (
                      <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-400 italic mb-1">Example:</p>
                        <div className="flex items-start gap-2">
                          <p className="text-gray-800 dark:text-gray-200 flex-1">"{def.example}"</p>
                          <button
                            onClick={() => handlePronounceSentence(def.example!)}
                            disabled={isSpeaking}
                            className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 flex items-center justify-center transition-all disabled:opacity-50 flex-shrink-0"
                          >
                            {isSpeaking ? (
                              <Loader2 className="w-4 h-4 text-green-600 animate-spin" />
                            ) : (
                              <Volume2 className="w-4 h-4 text-green-600" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Synonyms */}
            {wordInfo.synonyms.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Synonyms
                </h3>
                <div className="flex flex-wrap gap-2">
                  {wordInfo.synonyms.map((synonym, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearch(synonym)}
                      className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
                    >
                      {synonym}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Antonyms */}
            {wordInfo.antonyms.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Antonyms</h3>
                <div className="flex flex-wrap gap-2">
                  {wordInfo.antonyms.map((antonym, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearch(antonym)}
                      className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                    >
                      {antonym}
                    </button>
                  ))}
                    </div>
                  </div>
                )}

            {/* Example Sentences */}
            {wordInfo.allExamples.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Example Sentences</h3>
                <div className="space-y-3">
                  {wordInfo.allExamples.map((example, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-start gap-2">
                        <p className="text-gray-800 dark:text-gray-200 flex-1 leading-relaxed">"{example}"</p>
                        <button
                          onClick={() => handlePronounceSentence(example)}
                          disabled={isSpeaking}
                          className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 flex items-center justify-center transition-all disabled:opacity-50 flex-shrink-0"
                        >
                          {isSpeaking ? (
                            <Loader2 className="w-4 h-4 text-green-600 animate-spin" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-green-600" />
                          )}
                        </button>
                </div>
              </div>
            ))}
                </div>
              </div>
            )}

            {/* Grammar Info */}
            {wordInfo.grammarInfo && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md mb-12">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Grammar</h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">Part of Speech:</span>{' '}
                    <span className="text-gray-800 dark:text-gray-200">{wordInfo.grammarInfo.partOfSpeech}</span>
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!wordInfo && !isLoading && !error && (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
              <BookOpen className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Discover New Words!</h3>
            <p className="text-gray-600 dark:text-gray-400 text-center max-w-sm mb-6">
              Search for any word to learn its meaning, pronunciation, synonyms, and see it used in sentences.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Click the <span className="font-semibold text-purple-600 dark:text-purple-400">Discover</span> button above to explore words by difficulty level!
            </p>
          </div>
      )}
      </div>
    </div>
  );
};

export default WordMeaning;
