import { getAssetUrl } from '../utils/assetUrl';

// Kid-friendly chatroom topics for peer-to-peer calling

export interface ChatRoom {
  id: string;
  title: string;
  description: string;
  emoji: string;
  topic: string;
  icebreakers: string[];
  background: string;
  backgroundImage?: string; // Path to background image
  conversationStarters: string[];
}

export const chatRooms: ChatRoom[] = [
  {
    id: 'favorite-animals',
    title: 'Favorite Animals',
    description: 'Talk about your favorite animals and pets',
    emoji: '🐶',
    topic: 'Favorite Animals',
    icebreakers: [
      'What is your favorite animal?',
      'Do you have any pets at home?',
      'If you could be any animal for a day, which would you choose?'
    ],
    conversationStarters: [
      'My favorite animal is...',
      'I love animals because...',
      'The most interesting animal I know is...'
    ],
    background: 'from-[#FFF5E6] to-[#FFE4CC]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Favorite Animals.jpeg')
  },
  {
    id: 'hobbies-fun',
    title: 'Hobbies & Fun',
    description: 'Share what you love to do in your free time',
    emoji: '🎨',
    topic: 'Hobbies and Fun Activities',
    icebreakers: [
      'What do you like to do after school?',
      'What is your favorite hobby?',
      'Do you play any sports or games?'
    ],
    conversationStarters: [
      'In my free time, I enjoy...',
      'My favorite hobby is...',
      'I learned to...'
    ],
    background: 'from-[#E6F9FF] to-[#CCF0FF]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Hobbies & Fun.jpeg')
  },
  {
    id: 'school-life',
    title: 'School Life',
    description: 'Chat about school, friends, and learning',
    emoji: '📚',
    topic: 'School and Learning',
    icebreakers: [
      'What is your favorite subject in school?',
      'Do you have a best friend at school?',
      'What did you learn today that was interesting?'
    ],
    conversationStarters: [
      'At school, I enjoy...',
      'My favorite teacher...',
      'The most fun thing about school is...'
    ],
    background: 'from-[#F0E6FF] to-[#E0CCFF]',
    backgroundImage: getAssetUrl('images/practice-with-humans/School Life.jpeg')
  },
  {
    id: 'favorite-foods',
    title: 'Favorite Foods',
    description: 'Discuss yummy foods and recipes',
    emoji: '🍕',
    topic: 'Food and Cooking',
    icebreakers: [
      'What is your favorite food?',
      'Do you help cook at home?',
      'What snack do you enjoy the most?'
    ],
    conversationStarters: [
      'I love eating...',
      'My favorite dish is...',
      'The best food I ever had was...'
    ],
    background: 'from-[#FFE6F0] to-[#FFCCE0]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Favorite Foods.jpeg')
  },
  {
    id: 'books-stories',
    title: 'Books & Stories',
    description: 'Talk about favorite books and stories',
    emoji: '📖',
    topic: 'Books and Stories',
    icebreakers: [
      'What is your favorite book?',
      'Do you like reading stories?',
      'What story made you laugh the most?'
    ],
    conversationStarters: [
      'My favorite book is...',
      'I enjoy reading about...',
      'The best story I read was...'
    ],
    background: 'from-[#E6FFE6] to-[#CCFFCC]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Books & Stories.jpeg')
  },
  {
    id: 'family-traditions',
    title: 'Family & Traditions',
    description: 'Share about your family and special traditions',
    emoji: '👨‍👩‍👧‍👦',
    topic: 'Family and Traditions',
    icebreakers: [
      'Tell me about your family',
      'What is a special tradition in your family?',
      'What do you like to do with your family?'
    ],
    conversationStarters: [
      'In my family, we...',
      'A special tradition we have is...',
      'I enjoy spending time with...'
    ],
    background: 'from-[#FFF0E6] to-[#FFE5CC]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Family & Traditions.jpeg')
  },
  {
    id: 'dreams-future',
    title: 'Dreams & Future',
    description: 'Talk about your dreams and what you want to be',
    emoji: '✨',
    topic: 'Dreams and Future Goals',
    icebreakers: [
      'What do you want to be when you grow up?',
      'What is your biggest dream?',
      'If you could do anything, what would it be?'
    ],
    conversationStarters: [
      'When I grow up, I want to...',
      'My dream is to...',
      'I hope to become...'
    ],
    background: 'from-[#FFFFE6] to-[#FFFFCC]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Dreams & Future.png')
  },
  {
    id: 'superheroes',
    title: 'Superheroes',
    description: 'Chat about favorite superheroes and superpowers',
    emoji: '🦸',
    topic: 'Superheroes and Superpowers',
    icebreakers: [
      'Who is your favorite superhero?',
      'If you had a superpower, what would it be?',
      'What makes someone a hero?'
    ],
    conversationStarters: [
      'My favorite superhero is...',
      'If I had a superpower...',
      'A real-life hero to me is...'
    ],
    background: 'from-[#E6E6FF] to-[#CCCCFF]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Superheroes.png')
  },
  {
    id: 'nature-outdoors',
    title: 'Nature & Outdoors',
    description: 'Discuss nature, parks, and outdoor adventures',
    emoji: '🌳',
    topic: 'Nature and Outdoor Activities',
    icebreakers: [
      'Do you like playing outside?',
      'What is your favorite place in nature?',
      'Have you been on any outdoor adventures?'
    ],
    conversationStarters: [
      'When I go outside, I like to...',
      'My favorite outdoor activity is...',
      'The most beautiful place I visited was...'
    ],
    background: 'from-[#E6FFF5] to-[#CCFFE6]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Nature & Outdoors.png')
  },
  {
    id: 'festivals-celebrations',
    title: 'Festivals & Celebrations',
    description: 'Share about festivals and special celebrations',
    emoji: '🎉',
    topic: 'Festivals and Celebrations',
    icebreakers: [
      'What is your favorite festival?',
      'How do you celebrate special days?',
      'What makes celebrations fun for you?'
    ],
    conversationStarters: [
      'My favorite festival is...',
      'During celebrations, we...',
      'I love festivals because...'
    ],
    background: 'from-[#FFE6FF] to-[#FFCCFF]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Festivals & Celebrations.png')
  },
  {
    id: 'music-dance',
    title: 'Music & Dance',
    description: 'Talk about music, songs, and dancing',
    emoji: '🎵',
    topic: 'Music and Dance',
    icebreakers: [
      'What type of music do you like?',
      'Do you like to dance?',
      'What is your favorite song?'
    ],
    conversationStarters: [
      'I enjoy listening to...',
      'My favorite song is...',
      'When I dance, I feel...'
    ],
    background: 'from-[#FFF5FF] to-[#FFE6FF]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Music & Dance.png')
  },
  {
    id: 'movies-cartoons',
    title: 'Movies & Cartoons',
    description: 'Discuss favorite movies and cartoon characters',
    emoji: '🎬',
    topic: 'Movies and Cartoons',
    icebreakers: [
      'What is your favorite movie?',
      'Who is your favorite cartoon character?',
      'What movie made you laugh the most?'
    ],
    conversationStarters: [
      'My favorite movie is...',
      'I love watching...',
      'The funniest cartoon is...'
    ],
    background: 'from-[#FFE6E6] to-[#FFCCCC]',
    backgroundImage: getAssetUrl('images/practice-with-humans/Movies & Cartoons.png')
  }
];

export const getChatRoomById = (id: string): ChatRoom | undefined => {
  return chatRooms.find(room => room.id === id);
};

export const getRandomIcebreaker = (roomId: string): string => {
  const room = getChatRoomById(roomId);
  if (!room || room.icebreakers.length === 0) return '';
  return room.icebreakers[Math.floor(Math.random() * room.icebreakers.length)];
};
