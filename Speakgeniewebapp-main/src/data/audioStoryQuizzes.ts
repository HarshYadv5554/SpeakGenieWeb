export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct answer (0-based)
}

export interface AudioStoryQuiz {
  storyId: string;
  questions: QuizQuestion[];
}

export const audioStoryQuizzes: AudioStoryQuiz[] = [
  {
    storyId: 'prahlad-inner-strength',
    questions: [
      {
        question: 'What is the main theme of Prahlad\'s story?',
        options: [
          'Fear and running away',
          'Inner strength and courage',
          'Following orders blindly',
          'Being afraid of everything'
        ],
        correctAnswer: 1
      },
      {
        question: 'Who is Prahlad\'s father?',
        options: [
          'A kind king',
          'Hiranyakashipu, the demon king',
          'A wise teacher',
          'A villager'
        ],
        correctAnswer: 1
      },
      {
        question: 'What did Holika plan to do with Prahlad?',
        options: [
          'Teach him magic',
          'Sit in fire with him to harm him',
          'Take him to school',
          'Give him a gift'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happened to the magical cloak during the fire trial?',
        options: [
          'It burned away',
          'It flew from Holika and protected Prahlad',
          'It disappeared',
          'It stayed with Holika'
        ],
        correctAnswer: 1
      },
      {
        question: 'What did Prahlad believe gives him courage?',
        options: [
          'His father\'s power',
          'His faith and what is right',
          'The magical cloak',
          'Running away'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does Prahlad teach about fear?',
        options: [
          'Fear controls everyone',
          'Fear only controls those who let it',
          'We should always be afraid',
          'Fear is stronger than courage'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the story?',
        options: [
          'Always follow orders',
          'True bravery comes from inner strength and faith',
          'Magic can solve all problems',
          'Running away is the best solution'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'teamwork-leadership',
    questions: [
      {
        question: 'What is the main lesson about teamwork?',
        options: [
          'Working alone is better',
          'Working together achieves more',
          'Leaders should do everything',
          'Teamwork is not important'
        ],
        correctAnswer: 1
      },
      {
        question: 'What makes a good leader?',
        options: [
          'Being bossy',
          'Leading with kindness and helping others',
          'Doing everything alone',
          'Not listening to others'
        ],
        correctAnswer: 1
      },
      {
        question: 'Why is teamwork important?',
        options: [
          'It makes things harder',
          'It helps achieve goals together',
          'It causes problems',
          'It wastes time'
        ],
        correctAnswer: 1
      },
      {
        question: 'What should a leader do?',
        options: [
          'Control everything',
          'Guide and support the team',
          'Work alone',
          'Ignore team members'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does kindness help in leadership?',
        options: [
          'It makes people weak',
          'It builds trust and respect',
          'It has no effect',
          'It causes problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when a team works together?',
        options: [
          'Nothing gets done',
          'They achieve more than alone',
          'They fight more',
          'They waste time'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the key to successful teamwork?',
        options: [
          'Everyone working separately',
          'Cooperation and helping each other',
          'One person doing everything',
          'Ignoring team members'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'magic-pencil',
    questions: [
      {
        question: 'What is special about the magic pencil?',
        options: [
          'It writes by itself',
          'It brings drawings to life',
          'It never needs sharpening',
          'It is very expensive'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about creativity?',
        options: [
          'Creativity is not important',
          'Imagination and creativity are powerful',
          'Only artists can be creative',
          'Creativity causes problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when you use your imagination?',
        options: [
          'Nothing special',
          'Amazing things can happen',
          'You get in trouble',
          'It wastes time'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main message about creativity?',
        options: [
          'Don\'t be creative',
          'Use your imagination to create wonderful things',
          'Only draw simple things',
          'Creativity is dangerous'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does the magic pencil help?',
        options: [
          'It does homework',
          'It brings drawings to life',
          'It writes stories',
          'It draws automatically'
        ],
        correctAnswer: 1
      },
      {
        question: 'What should we do with our creativity?',
        options: [
          'Hide it',
          'Use it to create and explore',
          'Ignore it',
          'Be afraid of it'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the story\'s lesson about imagination?',
        options: [
          'Imagination is useless',
          'Imagination can make dreams come true',
          'Only children can imagine',
          'Imagination causes problems'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'melody-friendship',
    questions: [
      {
        question: 'What is the main theme of the story?',
        options: [
          'Music is not important',
          'Friendship and courage',
          'Being alone is better',
          'Avoiding friends'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the melody represent?',
        options: [
          'Just a song',
          'The bond of friendship',
          'A noise',
          'Something scary'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does friendship help in the story?',
        options: [
          'It causes problems',
          'It gives courage and support',
          'It makes things harder',
          'It has no effect'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does courage mean in friendship?',
        options: [
          'Running away',
          'Standing by friends when they need help',
          'Ignoring friends',
          'Being afraid'
        ],
        correctAnswer: 1
      },
      {
        question: 'What makes friendship special?',
        options: [
          'Nothing',
          'Supporting and caring for each other',
          'Being mean',
          'Ignoring each other'
        ],
        correctAnswer: 1
      },
      {
        question: 'How do friends help each other?',
        options: [
          'They don\'t help',
          'They support and encourage each other',
          'They fight',
          'They ignore problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the lesson about friendship?',
        options: [
          'Friends are not important',
          'True friendship brings courage and joy',
          'Avoid making friends',
          'Friends cause trouble'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'monkey-king',
    questions: [
      {
        question: 'What is the main lesson of the Monkey King story?',
        options: [
          'Being selfish',
          'Selflessness and helping others',
          'Taking everything for yourself',
          'Ignoring others\' needs'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does selflessness mean?',
        options: [
          'Thinking only of yourself',
          'Putting others\' needs before your own',
          'Being greedy',
          'Not caring about anyone'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does the Monkey King help others?',
        options: [
          'He doesn\'t help',
          'He sacrifices for others\' benefit',
          'He takes from others',
          'He ignores problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when you help others?',
        options: [
          'Nothing good',
          'You make the world better',
          'You lose everything',
          'It causes problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the value of helping others?',
        options: [
          'No value',
          'It brings happiness and makes a difference',
          'It wastes time',
          'It causes trouble'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about kindness?',
        options: [
          'Kindness is weak',
          'Kindness and selflessness are powerful',
          'Don\'t be kind',
          'Kindness doesn\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the Monkey King story?',
        options: [
          'Be selfish',
          'Helping others is more important than helping yourself',
          'Take everything',
          'Ignore others'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'wind-and-sun',
    questions: [
      {
        question: 'What is the main lesson of "The Wind and the Sun"?',
        options: [
          'Force is better',
          'Kindness and gentleness are more powerful',
          'Being mean works',
          'Strength is everything'
        ],
        correctAnswer: 1
      },
      {
        question: 'What did the Wind try to do?',
        options: [
          'Help gently',
          'Use force to remove the coat',
          'Be kind',
          'Do nothing'
        ],
        correctAnswer: 1
      },
      {
        question: 'What did the Sun do?',
        options: [
          'Used force',
          'Shone warmly and gently',
          'Did nothing',
          'Got angry'
        ],
        correctAnswer: 1
      },
      {
        question: 'Who won the challenge?',
        options: [
          'The Wind',
          'The Sun',
          'Neither',
          'Both'
        ],
        correctAnswer: 1
      },
      {
        question: 'Why did the Sun win?',
        options: [
          'It was stronger',
          'It used warmth and kindness',
          'It used force',
          'It was lucky'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about persuasion?',
        options: [
          'Force always works',
          'Kindness is more effective than force',
          'Being mean is better',
          'Nothing works'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the fable?',
        options: [
          'Use force',
          'Gentleness and kindness achieve more than force',
          'Be mean',
          'Do nothing'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'waiting-with-foxy',
    questions: [
      {
        question: 'What is the main theme of "Waiting with Foxy"?',
        options: [
          'Being impatient',
          'Patience and friendship',
          'Giving up quickly',
          'Not waiting for anything'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Foxy teach about waiting?',
        options: [
          'Waiting is useless',
          'Patience is important',
          'Never wait',
          'Waiting is boring'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does patience help in the story?',
        options: [
          'It doesn\'t help',
          'It leads to good things',
          'It causes problems',
          'It wastes time'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when you are patient?',
        options: [
          'Nothing',
          'Good things come to those who wait',
          'You lose everything',
          'Problems get worse'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about friendship?',
        options: [
          'Friends are not worth waiting for',
          'True friends are worth waiting for',
          'Don\'t make friends',
          'Friends cause trouble'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the value of patience?',
        options: [
          'No value',
          'It brings rewards and good outcomes',
          'It wastes time',
          'It causes problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the lesson about waiting?',
        options: [
          'Never wait',
          'Patience and waiting can lead to wonderful things',
          'Waiting is boring',
          'Give up quickly'
        ],
        correctAnswer: 1
      }
    ]
  },
  // Age 10-13 stories quizzes
  {
    storyId: 'arabian-nights',
    questions: [
      {
        question: 'What is the magic phrase that opens the cave?',
        options: [
          'Open Barley',
          'Open Sesame',
          'Open Wheat',
          'Open Door'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happened to Cassim in the cave?',
        options: [
          'He found more treasure',
          'He forgot the magic words and was caught by thieves',
          'He escaped safely',
          'He shared the treasure with Ali Baba'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does Ali Baba teach about greed?',
        options: [
          'Take as much as you can',
          'Greed destroys, take only what you need',
          'Greed is good',
          'Never take anything'
        ],
        correctAnswer: 1
      },
      {
        question: 'Who helped give Cassim a proper burial?',
        options: [
          'Ali Baba',
          'Baba Mustafa, the tailor',
          'The thieves',
          'Cassim\'s wife alone'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme of Arabian Nights?',
        options: [
          'Wealth and power',
          'The consequences of greed and the value of wisdom',
          'Magic and spells',
          'Adventure and danger'
        ],
        correctAnswer: 1
      },
      {
        question: 'How did Ali Baba discover the cave?',
        options: [
          'He was told by a friend',
          'He heard thieves say "Open Sesame" and saw the cave open',
          'He found a map',
          'He followed a trail'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the story?',
        options: [
          'Always take what you can get',
          'Wisdom and moderation are better than greed',
          'Trust everyone',
          'Magic solves all problems'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'bridges-at-breakfast',
    questions: [
      {
        question: 'What is the main problem in Mia\'s family?',
        options: [
          'They don\'t have enough food',
          'Parents are fighting and there\'s tension at home',
          'Mia doesn\'t like school',
          'They need more money'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Layla do to help Mia?',
        options: [
          'She ignores the problem',
          'She offers support and tells Mia not to carry it alone',
          'She tells Mia to run away',
          'She blames Mia'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the counselor tell Mia?',
        options: [
          'Kids are responsible for fixing everything',
          'Kids aren\'t responsible for fixing everything, and Mia deserves peace too',
          'Parents will never stop fighting',
          'Mia should ignore the problem'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does "Bridges at the Breakfast" represent?',
        options: [
          'A physical bridge',
          'Building connections and understanding between family members',
          'A breakfast place',
          'A game'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main lesson of the story?',
        options: [
          'Children should fix family problems',
          'Communication and support help during difficult times',
          'Ignore family problems',
          'Run away from problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does Mia feel about mornings at home?',
        options: [
          'Happy and excited',
          'Drained and unhappy due to family tension',
          'Indifferent',
          'Very energetic'
        ],
        correctAnswer: 1
      },
      {
        question: 'What message does the story convey?',
        options: [
          'Problems solve themselves',
          'Seeking help and support is important during difficult times',
          'Children should handle everything alone',
          'Family problems don\'t matter'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'swara-at-beach',
    questions: [
      {
        question: 'What is Swara looking for at the beach?',
        options: [
          'Shells',
          'Baby turtles',
          'Dolphins',
          'Sandcastles'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when Swara blows into the shell?',
        options: [
          'Nothing happens',
          'She hears something magical and sees dolphins',
          'The shell breaks',
          'She gets scared'
        ],
        correctAnswer: 1
      },
      {
        question: 'What helps Swara stay focused on finding turtles?',
        options: [
          'The dolphins',
          'Her dog Muffin keeps her focused',
          'Other kids',
          'The sandcastles'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Swara learn about experiences?',
        options: [
          'Take many pictures',
          'Sometimes it\'s important to take in the experience and capture it with your eyes as a memory',
          'Forget about experiences',
          'Only take pictures'
        ],
        correctAnswer: 1
      },
      {
        question: 'What was Swara\'s adventure actually?',
        options: [
          'A real beach trip',
          'A dream',
          'A story she read',
          'A movie she watched'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme of the story?',
        options: [
          'Beach activities',
          'Adventure, curiosity, and appreciating nature',
          'Taking pictures',
          'Playing with dogs'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does Swara learn?',
        options: [
          'Always stay focused',
          'Appreciate experiences and create lasting memories',
          'Ignore distractions',
          'Only look for turtles'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'swara-in-forest',
    questions: [
      {
        question: 'What is Swara exploring in this episode?',
        options: [
          'A beach',
          'A forest',
          'A city',
          'A mountain'
        ],
        correctAnswer: 1
      },
      {
        question: 'What mysteries does Swara discover in the forest?',
        options: [
          'Nothing special',
          'Various natural wonders and secrets of the forest',
          'Only trees',
          'Wild animals'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the lesson focus of this episode?',
        options: [
          'Beach activities',
          'Adventure, curiosity, and nature exploration',
          'Staying home',
          'Avoiding forests'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does Swara approach the forest adventure?',
        options: [
          'With fear',
          'With curiosity and excitement',
          'With boredom',
          'With anger'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does exploring the forest teach Swara?',
        options: [
          'Forests are scary',
          'Nature has many wonders to discover',
          'Stay away from forests',
          'Forests are boring'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main message about nature?',
        options: [
          'Nature is dangerous',
          'Nature is full of mysteries and wonders to explore',
          'Avoid nature',
          'Nature is boring'
        ],
        correctAnswer: 1
      },
      {
        question: 'What quality does Swara show in the forest?',
        options: [
          'Fear',
          'Curiosity and adventurous spirit',
          'Laziness',
          'Anger'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'library-of-dreams',
    questions: [
      {
        question: 'Why does Valeria come to the Library of Dreams?',
        options: [
          'To read books',
          'She can\'t sleep and her thoughts won\'t rest',
          'To meet friends',
          'To study'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Celio tell Valeria about the library?',
        options: [
          'It\'s just a regular library',
          'Dreams wait patiently for those who seek them, and books can heal',
          'Books are boring',
          'It\'s only for reading'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when Valeria reads the green leather book?',
        options: [
          'Nothing',
          'The words carry her and she drifts into peaceful sleep',
          'She gets scared',
          'The book disappears'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Gilberto find in the library?',
        options: [
          'Nothing',
          'Inspiration for his writing',
          'A lost book',
          'Friends'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Celio say about books?',
        options: [
          'Books are useless',
          'Books know how to heal better than medicine sometimes',
          'Books are only for learning',
          'Books are boring'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme of the story?',
        options: [
          'Reading is hard',
          'Books and stories have the power to heal, inspire, and bring peace',
          'Libraries are boring',
          'Sleep is not important'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does the story teach?',
        options: [
          'Avoid libraries',
          'Stories and books can provide comfort, inspiration, and peace',
          'Reading is useless',
          'Sleep is not needed'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'power-of-focus',
    questions: [
      {
        question: 'What is the challenge Coach Dron gives the students?',
        options: [
          'Run a race',
          'Aim at the eye of a small bird on a tree branch',
          'Jump high',
          'Throw a ball'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Karan tell Aarav about focus?',
        options: [
          'Focus is about speed',
          'Focus is about ignoring everything else, not about speed',
          'Focus doesn\'t matter',
          'Focus is easy'
        ],
        correctAnswer: 1
      },
      {
        question: 'What distracts the other students?',
        options: [
          'Nothing',
          'Chatting, observing others, and getting distracted by movement',
          'The target',
          'The teacher'
        ],
        correctAnswer: 1
      },
      {
        question: 'How does Aarav achieve focus?',
        options: [
          'By rushing',
          'By closing his eyes, breathing deeply, and tuning out everything except the target',
          'By looking around',
          'By talking to others'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when Aarav releases the arrow?',
        options: [
          'He misses',
          'He hits the tiny eye perfectly',
          'The arrow breaks',
          'He gives up'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main lesson about focus?',
        options: [
          'Focus is not important',
          'True focus means ignoring distractions and keeping your mind on the goal',
          'Focus is easy',
          'You can\'t learn focus'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about achieving goals?',
        options: [
          'Goals are impossible',
          'With focus and determination, you can achieve difficult goals',
          'Give up easily',
          'Distractions help'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'year-of-wonders',
    questions: [
      {
        question: 'What is "Year of Wonders" about?',
        options: [
          'A boring year',
          'A year filled with extraordinary events and discoveries',
          'A sad year',
          'A normal year'
        ],
        correctAnswer: 1
      },
      {
        question: 'What makes the year "wonderful"?',
        options: [
          'Nothing special',
          'Extraordinary events and amazing discoveries',
          'Bad things',
          'Ordinary days'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme?',
        options: [
          'Boredom',
          'Wonder, discovery, and extraordinary experiences',
          'Sadness',
          'Ordinary life'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does the story teach?',
        options: [
          'Life is boring',
          'Every year can be filled with wonders if we look for them',
          'Nothing interesting happens',
          'Avoid new experiences'
        ],
        correctAnswer: 1
      },
      {
        question: 'How should we approach each year?',
        options: [
          'With fear',
          'With curiosity and openness to wonders',
          'With boredom',
          'With closed minds'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does "wonders" mean in the story?',
        options: [
          'Bad things',
          'Amazing and extraordinary events',
          'Nothing',
          'Problems'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the message about life?',
        options: [
          'Life is always boring',
          'Life can be filled with wonders and extraordinary moments',
          'Nothing good happens',
          'Avoid new experiences'
        ],
        correctAnswer: 1
      }
    ]
  },
  // Age 14-16+ stories quizzes
  {
    storyId: 'choosing-right-path',
    questions: [
      {
        question: 'What is the main conflict in the story?',
        options: [
          'A school project',
          'Riya and Aarav face peer pressure and must choose between honesty and popularity',
          'A sports competition',
          'A friendship problem'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Sahil try to do?',
        options: [
          'Help Riya and Aarav',
          'Influence Aarav to blame Riya and take credit for the work',
          'Work on the project',
          'Be a good friend'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Riya teach about dharma?',
        options: [
          'Follow the easy path',
          'Fairness and honesty matter more than popularity or shortcuts',
          'Take shortcuts',
          'Blame others'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Aarav choose to do?',
        options: [
          'Blame Riya',
          'Stand up for the truth and give credit to everyone',
          'Stay silent',
          'Take all the credit'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main lesson about making choices?',
        options: [
          'Choose the easy path',
          'Acting with patience, honesty, and fairness is stronger than reacting in anger',
          'Always react in anger',
          'Take shortcuts'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does "dharma" represent in the story?',
        options: [
          'Following the crowd',
          'Doing what is right and fair',
          'Taking shortcuts',
          'Being popular'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the story?',
        options: [
          'Popularity is most important',
          'Standing for truth and fairness is always the right choice',
          'Take shortcuts',
          'Blame others'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'fountain-and-mayor',
    questions: [
      {
        question: 'What is the story about?',
        options: [
          'A fountain',
          'Community, leadership, and making a difference',
          'A mayor',
          'A building'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the fountain represent?',
        options: [
          'Just water',
          'Community unity and positive change',
          'A decoration',
          'Nothing special'
        ],
        correctAnswer: 1
      },
      {
        question: 'What role does the mayor play?',
        options: [
          'A negative role',
          'Leadership in bringing the community together',
          'No role',
          'A destructive role'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme?',
        options: [
          'Individual success',
          'Community, leadership, and making a positive difference',
          'Competition',
          'Isolation'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does the story teach?',
        options: [
          'Work alone',
          'Leadership and community involvement can create positive change',
          'Ignore community',
          'Avoid leadership'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does making a difference mean?',
        options: [
          'Doing nothing',
          'Taking action to improve the community',
          'Staying silent',
          'Avoiding responsibility'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the message about leadership?',
        options: [
          'Leadership is not important',
          'Good leadership can unite communities and create positive change',
          'Avoid leadership',
          'Leadership is selfish'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'lesson-of-sapling',
    questions: [
      {
        question: 'What is the story about?',
        options: [
          'A tree',
          'Bad habits and the power of change',
          'A garden',
          'Nature'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the sapling represent?',
        options: [
          'Just a plant',
          'Growth, change, and overcoming bad habits',
          'A decoration',
          'Nothing'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main lesson?',
        options: [
          'Habits can\'t change',
          'Bad habits can be overcome with effort and determination',
          'Give up easily',
          'Habits don\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about change?',
        options: [
          'Change is impossible',
          'Change is possible with effort and the right mindset',
          'Never try to change',
          'Change is easy without effort'
        ],
        correctAnswer: 1
      },
      {
        question: 'How can bad habits be overcome?',
        options: [
          'They can\'t',
          'Through awareness, effort, and determination',
          'By ignoring them',
          'By giving up'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the message about personal growth?',
        options: [
          'Growth is impossible',
          'Personal growth comes from recognizing and changing bad habits',
          'Don\'t try to grow',
          'Growth happens automatically'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the sapling teach us?',
        options: [
          'Plants are useless',
          'Like a sapling grows, we can grow and change for the better',
          'Nothing grows',
          'Avoid growth'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'magical-pot',
    questions: [
      {
        question: 'What problem does Tofu face?',
        options: [
          'He lost his toys',
          'Jim and Jerry took his charity tokens and submitted them as their own',
          'He doesn\'t like school',
          'He has no friends'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does Tia tell Tofu about letting go?',
        options: [
          'Never let go',
          'Sometimes it\'s okay to let go of things and hold on to the joy they brought',
          'Always be angry',
          'Get revenge'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the magical pot do?',
        options: [
          'Nothing',
          'It multiplies whatever is placed inside it',
          'It breaks things',
          'It disappears'
        ],
        correctAnswer: 1
      },
      {
        question: 'What happens when the farmer becomes too greedy with the pot?',
        options: [
          'He gets richer',
          'He loses everything because greed destroys',
          'Nothing happens',
          'He becomes happy'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main lesson about letting go?',
        options: [
          'Never let go',
          'Letting go of material things and holding on to joy and memories is valuable',
          'Always hold on',
          'Material things are everything'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about greed?',
        options: [
          'Greed is good',
          'Greed can destroy what we have',
          'Be greedy',
          'Greed doesn\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of the story?',
        options: [
          'Hold on to everything',
          'Letting go and appreciating what we have is more important than greed',
          'Greed is good',
          'Material things are most important'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'path-of-purpose',
    questions: [
      {
        question: 'What is "The Path of Purpose" about?',
        options: [
          'A physical path',
          'Discovering your purpose and following your dreams',
          'A road',
          'Getting lost'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does finding your purpose mean?',
        options: [
          'Following others',
          'Discovering what truly matters to you and pursuing it',
          'Doing nothing',
          'Avoiding goals'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme?',
        options: [
          'Giving up',
          'Self-discovery, purpose, and following your dreams',
          'Avoiding dreams',
          'Following others blindly'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story teach about dreams?',
        options: [
          'Dreams are useless',
          'Discovering and following your purpose leads to fulfillment',
          'Ignore your dreams',
          'Dreams don\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'How do you find your path of purpose?',
        options: [
          'By following others',
          'Through self-reflection and pursuing what truly matters to you',
          'By doing nothing',
          'By avoiding goals'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the message about life goals?',
        options: [
          'Goals don\'t matter',
          'Finding and following your purpose gives life meaning',
          'Avoid goals',
          'Follow others\' goals'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story encourage?',
        options: [
          'Giving up',
          'Self-discovery and pursuing your true purpose',
          'Following others',
          'Avoiding purpose'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'three-little-pigs-incident',
    questions: [
      {
        question: 'What is "The Three Little Pigs Incident"?',
        options: [
          'The original story',
          'A modern retelling with unexpected twists and lessons',
          'A cooking story',
          'A building story'
        ],
        correctAnswer: 1
      },
      {
        question: 'What makes this version different?',
        options: [
          'Nothing',
          'It has unexpected twists and modern lessons',
          'It\'s the same',
          'It\'s shorter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lessons does the modern version teach?',
        options: [
          'No lessons',
          'New perspectives and unexpected lessons',
          'Old lessons only',
          'Nothing important'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme?',
        options: [
          'Building houses',
          'Learning from stories with new perspectives',
          'Pigs only',
          'Nothing special'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story show about classic tales?',
        options: [
          'They can\'t change',
          'Classic stories can be retold with new perspectives and lessons',
          'They\'re boring',
          'They don\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the value of retelling stories?',
        options: [
          'No value',
          'New perspectives can teach new lessons',
          'Stories shouldn\'t be retold',
          'It\'s useless'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the story encourage?',
        options: [
          'Sticking to old versions',
          'Looking at stories from new angles and learning new lessons',
          'Ignoring stories',
          'Avoiding new perspectives'
        ],
        correctAnswer: 1
      }
    ]
  },
  {
    storyId: 'wise-child',
    questions: [
      {
        question: 'What is Tofu complaining about at dinner?',
        options: [
          'Nothing',
          'He wants a burger instead of vegetables and rice',
          'He loves the food',
          'He\'s not hungry'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the parent tell Tofu about gratitude?',
        options: [
          'Nothing',
          'There are people who go without food for days, so be grateful for what you have',
          'Complain more',
          'Food doesn\'t matter'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the old man in the story do?',
        options: [
          'He\'s happy',
          'He complains about everything and is never satisfied',
          'He helps others',
          'He\'s grateful'
        ],
        correctAnswer: 1
      },
      {
        question: 'What does the young boy teach the old man?',
        options: [
          'Nothing',
          'A lesson about gratitude and appreciating what you have',
          'To complain more',
          'To be unhappy'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the main theme of the story?',
        options: [
          'Complaining',
          'Gratitude and appreciating what we have',
          'Being unhappy',
          'Wanting more'
        ],
        correctAnswer: 1
      },
      {
        question: 'What lesson does Tofu learn?',
        options: [
          'Complain more',
          'Be grateful for what you have instead of complaining',
          'Never be happy',
          'Want everything'
        ],
        correctAnswer: 1
      },
      {
        question: 'What is the moral of "The Wise Child"?',
        options: [
          'Complain about everything',
          'Gratitude and appreciation bring happiness',
          'Never be satisfied',
          'Want more things'
        ],
        correctAnswer: 1
      }
    ]
  }
];

/**
 * Get quiz for a specific audio story
 */
export function getQuizForStory(storyId: string): AudioStoryQuiz | undefined {
  return audioStoryQuizzes.find(quiz => quiz.storyId === storyId);
}

