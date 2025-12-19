/**
 * Notification Service
 * Handles scheduling and sending notifications for learning alarms
 */

interface AlarmSettings {
  wordOfTheHour: {
    enabled: boolean;
    interval: number;
  };
  dailyPractice: {
    enabled: boolean;
    time: string;
  };
  quizNotifications: {
    enabled: boolean;
    frequency: 'daily' | 'twice-daily' | 'hourly';
  };
}

// Vocabulary words for "Word of the Hour" notifications
const vocabularyWords = [
  { word: 'Eloquent', meaning: 'Fluent, persuasive, and expressive in speech', example: 'The speaker delivered an eloquent presentation.' },
  { word: 'Resilient', meaning: 'Able to recover quickly from difficulties', example: 'She is resilient and bounces back from setbacks.' },
  { word: 'Innovate', meaning: 'To introduce new ideas or methods', example: 'Companies must innovate to stay competitive.' },
  { word: 'Abundance', meaning: 'A very large quantity of something', example: 'There was an abundance of food at the party.' },
  { word: 'Diligent', meaning: 'Having or showing care and conscientiousness', example: 'He is a diligent student who studies every day.' },
  { word: 'Benevolent', meaning: 'Well-meaning and kindly', example: 'The benevolent donor helped many charities.' },
  { word: 'Ephemeral', meaning: 'Lasting for a very short time', example: 'Fame can be ephemeral in the entertainment industry.' },
  { word: 'Meticulous', meaning: 'Showing great attention to detail', example: 'She is meticulous about her work.' },
  { word: 'Pragmatic', meaning: 'Dealing with things realistically', example: 'We need a pragmatic approach to solve this problem.' },
  { word: 'Ambiguous', meaning: 'Open to more than one interpretation', example: 'His ambiguous statement confused everyone.' }
];

// Quiz questions for practice notifications
const quizQuestions = [
  { 
    question: 'What\'s the synonym of "calm"?', 
    options: ['Peaceful', 'Angry', 'Strong'],
    answer: 0
  },
  { 
    question: 'Which word means "very small"?', 
    options: ['Huge', 'Tiny', 'Average'],
    answer: 1
  },
  { 
    question: 'What does "brave" mean?', 
    options: ['Fearless', 'Scared', 'Lazy'],
    answer: 0
  },
  { 
    question: 'Choose the correct article: ___ apple', 
    options: ['A', 'An', 'The'],
    answer: 1
  },
  { 
    question: 'What\'s the past tense of "go"?', 
    options: ['Goed', 'Went', 'Gone'],
    answer: 1
  },
  { 
    question: 'Which word means "smart"?', 
    options: ['Intelligent', 'Dull', 'Slow'],
    answer: 0
  },
  { 
    question: 'What\'s the opposite of "hot"?', 
    options: ['Warm', 'Cold', 'Cool'],
    answer: 1
  },
  { 
    question: 'Choose the correct form: She ___ to school.', 
    options: ['go', 'goes', 'going'],
    answer: 1
  }
];

// Motivational messages for daily practice
const motivationalMessages = [
  'Great morning to boost your English! 🌟',
  'Time to practice English! You\'re doing great! 💪',
  'Let\'s learn something new today! 📚',
  'Your daily English practice awaits! 🎯',
  'Keep up the great work with English! ⭐',
  'Morning English time - Let\'s go! 🚀',
  'Ready for today\'s English challenge? 🏆',
  'Practice makes perfect! Let\'s start! ✨'
];

class NotificationService {
  private intervals: Map<string, number> = new Map();
  private timeouts: Map<string, number> = new Map();

  /**
   * Request notification permission from the user
   */
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  /**
   * Show a notification
   */
  private showNotification(title: string, options: NotificationOptions) {
    if (Notification.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }

  /**
   * Schedule Word of the Hour notifications
   */
  private scheduleWordOfTheHour(intervalHours: number) {
    this.clearAlarm('wordOfTheHour');

    const intervalMs = intervalHours * 60 * 60 * 1000;
    
    // Show first notification immediately
    this.sendWordNotification();

    // Schedule recurring notifications
    const intervalId = window.setInterval(() => {
      this.sendWordNotification();
    }, intervalMs);

    this.intervals.set('wordOfTheHour', intervalId);
  }

  /**
   * Send a word notification
   */
  private sendWordNotification() {
    const randomWord = vocabularyWords[Math.floor(Math.random() * vocabularyWords.length)];
    
    this.showNotification('🔔 Your Word Alarm!', {
      body: `"${randomWord.word}" – ${randomWord.meaning}\n\nExample: ${randomWord.example}`,
      tag: 'word-of-hour',
      requireInteraction: false,
      silent: false
    });
  }

  /**
   * Schedule Daily Practice Wake-Up notification
   */
  private scheduleDailyPractice(timeString: string) {
    this.clearAlarm('dailyPractice');

    const scheduleNext = () => {
      const [hours, minutes] = timeString.split(':').map(Number);
      const now = new Date();
      const scheduled = new Date();
      scheduled.setHours(hours, minutes, 0, 0);

      // If the time has passed today, schedule for tomorrow
      if (scheduled <= now) {
        scheduled.setDate(scheduled.getDate() + 1);
      }

      const timeUntilNext = scheduled.getTime() - now.getTime();

      const timeoutId = window.setTimeout(() => {
        this.sendDailyPracticeNotification();
        // Schedule the next day's notification
        scheduleNext();
      }, timeUntilNext);

      this.timeouts.set('dailyPractice', timeoutId);
    };

    scheduleNext();
  }

  /**
   * Send a daily practice notification
   */
  private sendDailyPracticeNotification() {
    const randomMotivation = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    const randomQuiz = quizQuestions[Math.floor(Math.random() * quizQuestions.length)];
    
    this.showNotification('⏰ Morning English Boost!', {
      body: `${randomMotivation}\n\n${randomQuiz.question}\n${randomQuiz.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join(' | ')}`,
      tag: 'daily-practice',
      requireInteraction: true,
      silent: false
    });
  }

  /**
   * Schedule Quiz notifications
   */
  private scheduleQuizNotifications(frequency: 'daily' | 'twice-daily' | 'hourly') {
    this.clearAlarm('quizNotifications');

    let intervalMs: number;
    
    switch (frequency) {
      case 'hourly':
        intervalMs = 60 * 60 * 1000; // 1 hour
        break;
      case 'twice-daily':
        intervalMs = 12 * 60 * 60 * 1000; // 12 hours
        break;
      case 'daily':
      default:
        intervalMs = 24 * 60 * 60 * 1000; // 24 hours
        break;
    }

    // Send first quiz after 5 minutes
    const initialTimeoutId = window.setTimeout(() => {
      this.sendQuizNotification();
      
      // Then schedule recurring notifications
      const intervalId = window.setInterval(() => {
        this.sendQuizNotification();
      }, intervalMs);

      this.intervals.set('quizNotifications', intervalId);
    }, 5 * 60 * 1000);

    this.timeouts.set('quizNotifications', initialTimeoutId);
  }

  /**
   * Send a quiz notification
   */
  private sendQuizNotification() {
    const randomQuiz = quizQuestions[Math.floor(Math.random() * quizQuestions.length)];
    
    this.showNotification('📝 Quick English Quiz!', {
      body: `${randomQuiz.question}\n\n${randomQuiz.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join('\n')}`,
      tag: 'quiz-notification',
      requireInteraction: true,
      silent: false
    });
  }

  /**
   * Clear a specific alarm
   */
  private clearAlarm(alarmType: string) {
    // Clear interval
    const intervalId = this.intervals.get(alarmType);
    if (intervalId !== undefined) {
      window.clearInterval(intervalId);
      this.intervals.delete(alarmType);
    }

    // Clear timeout
    const timeoutId = this.timeouts.get(alarmType);
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
      this.timeouts.delete(alarmType);
    }
  }

  /**
   * Start all alarms based on settings
   */
  async startAlarms(settings: AlarmSettings) {
    // Request permission first
    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      console.warn('Notification permission not granted');
      return;
    }

    // Word of the Hour
    if (settings.wordOfTheHour.enabled) {
      this.scheduleWordOfTheHour(settings.wordOfTheHour.interval);
    } else {
      this.clearAlarm('wordOfTheHour');
    }

    // Daily Practice
    if (settings.dailyPractice.enabled) {
      this.scheduleDailyPractice(settings.dailyPractice.time);
    } else {
      this.clearAlarm('dailyPractice');
    }

    // Quiz Notifications
    if (settings.quizNotifications.enabled) {
      this.scheduleQuizNotifications(settings.quizNotifications.frequency);
    } else {
      this.clearAlarm('quizNotifications');
    }
  }

  /**
   * Stop all alarms
   */
  stopAllAlarms() {
    this.clearAlarm('wordOfTheHour');
    this.clearAlarm('dailyPractice');
    this.clearAlarm('quizNotifications');
  }
}

// Export singleton instance
export const notificationService = new NotificationService();
