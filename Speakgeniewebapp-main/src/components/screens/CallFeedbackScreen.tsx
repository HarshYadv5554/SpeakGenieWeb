import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BrainCircuit, CheckCircle2, Loader2, Mic, RefreshCcw, Sparkles, XCircle } from 'lucide-react';
import { useWebRTC } from '../../contexts/WebRTCContext';

interface CallFeedbackScreenProps {
  onNavigate?: (screen: 'home' | 'call' | 'call-feedback' | 'profile' | 'learn') => void;
}

const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const CallFeedbackScreen: React.FC<CallFeedbackScreenProps> = ({ onNavigate }) => {
  const {
    latestFeedback,
    feedbackHistory,
    feedbackLoading,
    feedbackError,
    clearLatestFeedback,
  } = useWebRTC();

  const combinedFeedbacks = useMemo(() => {
    const map = new Map<string, typeof feedbackHistory[number]>();
    if (latestFeedback) {
      map.set(latestFeedback.id, latestFeedback);
    }
    feedbackHistory.forEach((entry) => {
      map.set(entry.id, entry);
    });
    return Array.from(map.values())
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  }, [latestFeedback, feedbackHistory]);

  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(combinedFeedbacks[0]?.id ?? null);

  useEffect(() => {
    if (latestFeedback) {
      setSelectedFeedbackId(latestFeedback.id);
    }
  }, [latestFeedback]);

  useEffect(() => {
    if (!selectedFeedbackId && combinedFeedbacks[0]) {
      setSelectedFeedbackId(combinedFeedbacks[0].id);
    }
  }, [selectedFeedbackId, combinedFeedbacks]);

  const selectedFeedback = useMemo(() => combinedFeedbacks.find(entry => entry?.id === selectedFeedbackId) ?? combinedFeedbacks[0] ?? null, [combinedFeedbacks, selectedFeedbackId]);

  const handleBack = () => {
    clearLatestFeedback();
    onNavigate?.('call');
  };

  const handleDone = () => {
    clearLatestFeedback();
    onNavigate?.('home');
  };

  if (feedbackLoading) {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center text-center px-6">
        <Loader2 className="w-10 h-10 text-green-500 animate-spin mb-4" />
        <p className="text-gray-700 font-medium">Coach Mira is listening carefully to your call...</p>
        <p className="text-sm text-gray-500 mt-2">Give us a moment to prepare your personalised feedback.</p>
      </div>
    );
  }

  if (feedbackError) {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
        <XCircle className="w-12 h-12 text-red-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">We could not analyse this call</h2>
        <p className="text-gray-600 mb-6">{feedbackError}</p>
        <button
          onClick={handleBack}
          className="bg-green-500 text-white font-semibold px-6 py-3 rounded-full shadow"
        >
          Try Another Call
        </button>
      </div>
    );
  }

  if (!selectedFeedback) {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
        <BrainCircuit className="w-12 h-12 text-green-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ready for your first call?</h2>
        <p className="text-gray-600 mb-6">Call a practice partner to receive detailed AI feedback like a dedicated teacher.</p>
        <button
          onClick={handleBack}
          className="bg-green-500 text-white font-semibold px-6 py-3 rounded-full shadow"
        >
          Start Practising
        </button>
      </div>
    );
  }

  // Check if no audio was captured (all scores are 0)
  const noAudioCaptured = selectedFeedback.scores.overall === 0;

  if (noAudioCaptured) {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
        <XCircle className="w-16 h-16 text-orange-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Audio Captured</h2>
        <p className="text-gray-600 mb-2">{selectedFeedback.summary}</p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6 text-left">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">💡 Tips:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            {selectedFeedback.improvements.map((tip, idx) => (
              <li key={idx} className="flex gap-2">
                <span>•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
        <button
          onClick={handleBack}
          className="bg-green-500 text-white font-semibold px-6 py-3 rounded-full shadow"
        >
          Try Another Call
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-[#F8FEF9] via-white to-[#F3F5FF] flex flex-col w-full">
      <header className="flex items-center justify-between px-5" style={{ paddingTop: 'max(3rem, env(safe-area-inset-top))' }}>
        <button
          onClick={handleBack}
          className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center text-gray-600"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="text-center flex-1">
          <p className="text-xs uppercase tracking-widest text-gray-400">Coach Mira</p>
          <h1 className="text-lg font-semibold text-gray-900">Speaking Feedback</h1>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 overflow-y-auto px-5 pb-24" style={{ paddingBottom: 'max(7rem, calc(7rem + env(safe-area-inset-bottom)))' }}>
        <section className="bg-white rounded-3xl shadow-sm border border-green-50 p-5 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-400">Recorded on {formatDateTime(selectedFeedback.createdAt)}</p>
              <h2 className="text-xl font-semibold text-gray-900 mt-1">{selectedFeedback.summary}</h2>
              <p className="text-sm text-gray-500 mt-2">{Math.max(selectedFeedback.durationSeconds, 1)}s • Sentiment: {selectedFeedback.sentiment}</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4 mb-6">
          {Object.entries(selectedFeedback.scores).map(([label, value]) => (
            <div key={label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">{label}</p>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-semibold text-gray-900">{value}</span>
                <span className="text-xs text-gray-400">/ 10</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full mt-3 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-green-600" style={{ width: `${(value / 10) * 100}%` }} />
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-green-500" />
            What You Did Well
          </h3>
          <ul className="mt-3 space-y-3 text-sm text-gray-700 leading-relaxed">
            {selectedFeedback.strengths.length > 0 ? (
              selectedFeedback.strengths.map((item, index) => (
                <li key={`strength-${index}`} className="flex gap-2">
                  <span className="text-green-500">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-gray-500">Coach Mira could not detect clear strengths this time. Let\'s try again!</li>
            )}
          </ul>
        </section>

        <section className="bg-white rounded-3xl p-5 shadow-sm border border-yellow-100 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <RefreshCcw size={18} className="text-yellow-500" />
            Focus Areas
          </h3>
          <ul className="mt-3 space-y-3 text-sm text-gray-700 leading-relaxed">
            {selectedFeedback.improvements.length > 0 ? (
              selectedFeedback.improvements.map((item, index) => (
                <li key={`improvement-${index}`} className="flex gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-gray-500">No major issues spotted. Keep up the great work!</li>
            )}
          </ul>
        </section>

        <section className="bg-white rounded-3xl p-5 shadow-sm border border-blue-100 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <BrainCircuit size={18} className="text-blue-500" />
            Homework Coach Mira Recommends
          </h3>
          <ul className="mt-3 space-y-3 text-sm text-gray-700 leading-relaxed">
            {selectedFeedback.homework.length > 0 ? (
              selectedFeedback.homework.map((item, index) => (
                <li key={`homework-${index}`} className="flex gap-2">
                  <span className="text-blue-500">•</span>
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li className="text-gray-500">No homework for now. Keep practising conversations!</li>
            )}
          </ul>
        </section>

        {selectedFeedback.sentenceFeedback && selectedFeedback.sentenceFeedback.length > 0 && (
          <section className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 mb-6">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Mic size={18} className="text-purple-500" />
              Sentence-by-Sentence Analysis
            </h3>
            <div className="space-y-4">
              {selectedFeedback.sentenceFeedback.map((sentenceFb, index) => (
                <div
                  key={`sentence-${index}`}
                  className={`p-4 rounded-2xl border ${
                    sentenceFb.isCorrect
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start gap-2 mb-2">
                    {sentenceFb.isCorrect ? (
                      <CheckCircle2 size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        "{sentenceFb.sentence}"
                      </p>
                      <p className="text-xs text-gray-600">{sentenceFb.feedback}</p>
                      
                      {!sentenceFb.isCorrect && sentenceFb.correctedVersion && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="text-xs font-semibold text-gray-700 mb-1">✓ Corrected:</p>
                          <p className="text-sm text-green-700 font-medium">"{sentenceFb.correctedVersion}"</p>
                        </div>
                      )}
                      
                      {sentenceFb.issues && sentenceFb.issues.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {sentenceFb.issues.map((issue, issueIdx) => (
                            <span
                              key={`issue-${issueIdx}`}
                              className="text-xs px-2 py-0.5 rounded-full bg-white border border-gray-300 text-gray-700"
                            >
                              {issue}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {combinedFeedbacks.length > 1 && (
          <section className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Mic size={18} className="text-gray-500" />
              Previous AI Reports
            </h3>
            <div className="space-y-3">
              {combinedFeedbacks.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setSelectedFeedbackId(entry.id)}
                  className={`w-full text-left rounded-2xl border px-4 py-3 transition ${
                    entry.id === selectedFeedback?.id
                      ? 'border-green-400 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-white hover:border-green-300'
                  }`}
                >
                  <p className="text-sm font-semibold flex items-center justify-between">
                    <span>Session from {formatDateTime(entry.createdAt ?? Date.now())}</span>
                    <span className="text-xs font-medium">Score {entry.scores.overall}/10</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1 overflow-hidden text-ellipsis">{entry.summary}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 w-full px-5 pb-5" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        <div className="bg-white shadow-lg rounded-3xl p-4 border border-gray-100">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleDone}
              className="flex-1 bg-green-500 text-white font-semibold py-3 rounded-2xl shadow"
            >
              Continue Learning
            </button>
            <button
              onClick={handleBack}
              className="px-4 py-3 rounded-2xl border border-gray-200 text-gray-700 font-semibold"
            >
              New Call
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CallFeedbackScreen;
