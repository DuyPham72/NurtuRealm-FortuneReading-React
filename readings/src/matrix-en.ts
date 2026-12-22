// English for the Destiny Matrix zones, the four soul lessons and the 26 karmic tails (rules.ts holds the Vietnamese).
// Zone roles follow the order of each zone's points in MATRIX_ZONES.
const UPPER_M = 'Above the male line: the father, husband and male friends you meet; qualities and talents inherited from your father';
const LOWER_M = 'Below the male line: something on your father’s side that you may want to understand better or make peace with, if any';
const UPPER_F = 'Above the female line: the mother, wife and female friends you meet; qualities and talents inherited from your mother';
const LOWER_F = 'Below the female line: something on your mother’s side that you may want to understand better or make peace with, if any';
export const ZONE_EN: Record<string, { title: string; about: string; roles: string[] }> = {
  'chan-dung': { title: 'Portrait zone', about: 'Your subconscious and certain habits of yours.', roles: [
    'Purple number: temperament, appearance, how you see yourself', 'Dark blue number: your relationship with your family and parents in childhood', 'Light blue number: raising children, and the lessons children bring you'] },
  'tai-nang': { title: 'Talent zone', about: 'Intuition, energy and the inspiration to live.', roles: [
    'Purple number: spiritual talent, awakening', 'Dark blue number: the talent of joining intellect and intuition; how you think and see the world', 'Light blue number: the talent of self-expression, your own resources'] },
  'an-toan': { title: 'Comfort zone', about: 'Who are you? Your main energy.', roles: ['Yellow number: personal potential, character traits'] },
  'vat-chat': { title: 'Material lesson zone', about: 'Around money and possessions.', roles: [
    'Red number: the main lesson about material things, your attitude to what you own', 'Middle number: spending and investing habits', 'Orange number: the entry to the money line; how you earn, lessons in handling money'] },
  'duoi-nghiep': { title: 'Karmic tail', about: 'The soul lessons you carry.', roles: [
    'Red number: the lesson, and what you are learning to notice', 'Middle number: a theme that often comes back, for you to think about', 'Orange number: the entry to the love line; how you show love, find the right person, the tests of love'] },
  'tai-chinh': { title: 'Money line', about: 'How your money flows.', roles: [
    'Orange number: your style and ability in earning, how to unlock the flow, money lessons', 'Middle number (under the $): your purse, money views and lifestyle, main work', 'Last number (also the first of the love line): spending instinct, the balance of money and love'] },
  'tinh-duyen': { title: 'Love line', about: 'The partner you are drawn to, the setting where love starts, and what still holds you back.', roles: [
    'First number (joining the money and love lines): the balance of money and love', 'Middle number (under the heart): your future partner, the qualities of someone who suits you', 'Orange number: entering a relationship, how to leave patterns that keep repeating'] },
  'dong-nam': { title: 'Male line', about: 'The image of the father, male relatives and the kind of men you tend to meet.', roles: [
    `${UPPER_M} (corner number)`, UPPER_M, UPPER_M, `${LOWER_M} (corner number)`, LOWER_M, LOWER_M] },
  'dong-nu': { title: 'Female line', about: 'The image of the mother, female relatives and the kind of women you tend to meet.', roles: [
    `${UPPER_F} (corner number)`, UPPER_F, UPPER_F, `${LOWER_F} (corner number)`, LOWER_F, LOWER_F] },
};

export const KARMIC_LESSONS_EN: { title: string; text: string; names: Record<string, string> }[] = [
  { title: 'Country', text: 'In the original method, the place where you were born and grew up is part of the lesson. You can ask yourself: what has my home place taught me?',
    names: { '13-7-21': 'strength that protects', '7-19-12': 'the warrior', '21-3-9': 'helping without keeping count' } },
  { title: 'Family', text: 'In the original method, relatives walk with you and help you know yourself better. You can ask yourself: who do I want to be closer to, and what do I want to tell them?',
    names: { '5-20-15': 'your own path', '20-8-6': 'family expectations', '8-5-15': 'loyalty' } },
  { title: 'Partners (friends, people around you, your partner)', text: 'In the original method, the people around us are like a mirror. If some situations seem to repeat, try asking: what do I want to do differently this time?',
    names: { '6-6-18': 'love without holding tight', '8-5-15': 'loyalty', '15-6-18': 'using your influence well', '6-15-9': 'passion and lasting ties' } },
  { title: 'Appearance and self-image', text: 'In the original method, how we see and show ourselves is a lesson too. You can ask yourself: what do I want others to see in me?',
    names: { '17-5-6': 'pride', '11-17-6': 'talent waiting to be shown', '9-9-18': 'sharing what you know' } },
];

export const KARMIC_TAILS_EN: Record<string, { name: string; ask: string; lesson: string }> = {
  '3-7-22': { name: 'Longing for freedom', ask: 'Do rules, ties or commitment sometimes make you step back and stay alone?', lesson: 'Look for freedom within; see discipline as something that gives you more freedom.' },
  '3-13-10': { name: 'Treasuring life', ask: 'What helps you find your balance on days when your feelings go up and down?', lesson: 'Welcome both good days and sad ones; notice the small things that make life feel worth living.' },
  '3-22-19': { name: 'Finding where you belong', ask: 'Where, and with whom, do you feel welcome? Do you often care for others and forget yourself?', lesson: 'Welcome yourself first; treat yourself with thanks and gentleness.' },
  '6-5-17': { name: 'Pride', ask: 'Is it hard to say you need help, even when you look calm?', lesson: 'Move forward by your own effort; turn pride into self-respect.' },
  '6-8-20': { name: 'Family expectations', ask: 'Is there a duty in the family that you carry but that is not really yours?', lesson: 'Be gentle with your family and yourself; put down the part that is not yours.' },
  '6-14-8': { name: 'Power and respect', ask: 'When things do not go your way, do you hold on tighter or let others decide?', lesson: 'Learn to be humble; lead with respect and support.' },
  '6-17-11': { name: 'Talent waiting to be shown', ask: 'Is there something you love and do well but feel shy to show?', lesson: 'Trust what you love and dare to show it, little by little.' },
  '6-20-14': { name: 'Giving and keeping your strength', ask: 'Do you often help others until you are worn out?', lesson: 'Care for others and still keep strength for yourself; say no when you need to.' },
  '9-3-21': { name: 'Helping without keeping count', ask: 'When you help someone, do you hope they will remember it? How do you feel if they forget?', lesson: 'Help people stand on their own; give without keeping count.' },
  '9-9-18': { name: 'Quiet strength', ask: 'Are there times when you know you can do it but still avoid deciding?', lesson: 'Accept what you are able to do; use it to create and to help.' },
  '9-12-3': { name: 'Independent and open', ask: 'You are used to handling everything alone; when did you last let someone take care of you?', lesson: 'Let yourself be loved; being independent and being close can go together.' },
  '9-15-6': { name: 'Passion and lasting ties', ask: 'What excites you at the start, and what makes you want to stay?', lesson: 'Tell strong feelings from a lasting bond; put your passion into creative work.' },
  '9-18-9': { name: 'Trusting yourself', ask: 'Do you often worry that others will sway your decisions?', lesson: 'Trust your own sense of things; practise saying clearly what you want and do not want.' },
  '12-19-7': { name: 'The warrior', ask: 'Have you ever joined an argument that, looking back, was not needed?', lesson: 'Use your strength to protect; choose what is worth speaking up for.' },
  '12-16-4': { name: 'The leader', ask: 'You are good at organising; is it easy for you to hand over work and hear other views?', lesson: 'Lead with warmth; share decisions and trust others.' },
  '15-5-8': { name: 'Loyalty', ask: 'What does it mean to you to be loyal to others and to yourself?', lesson: 'Keep your word to the people you value; look honestly at what you really need.' },
  '15-8-11': { name: 'Handling anger', ask: 'When you get angry, what sign does your body give you first?', lesson: 'Pause for a moment before you speak; use that energy to protect what matters.' },
  '15-20-5': { name: 'Your own path', ask: 'How are you different from your family, and what do you still want to keep?', lesson: 'Go your own way and still keep a bridge to your family.' },
  '18-3-12': { name: 'Being a friend to your body', ask: 'Do you usually speak to your body like a friend or like a strict critic?', lesson: 'Treat your body as a companion; rest when you need to.' },
  '18-6-6': { name: 'Love without holding tight', ask: 'When you care for someone, do you easily worry about losing them?', lesson: 'Love and still leave the other person free; fill your own life too.' },
  '18-6-15': { name: 'Using your influence well', ask: 'You sense how others feel; what do you usually do with that?', lesson: 'Use your fine sense to help and to listen, not to control.' },
  '18-9-9': { name: 'Sharing what you know', ask: 'Is there something you know well but do not share because you fear you are not good enough?', lesson: 'Share what you know, even when it is not perfect.' },
  '21-4-10': { name: 'Your own worth', ask: 'Are there times when you stay silent although you feel overlooked?', lesson: 'Speak up for what you need; remember that others do not decide your worth.' },
  '21-7-13': { name: 'Strength that protects', ask: 'When you have influence, what do you want to protect with it?', lesson: 'Value the people and things around you; use your strength to protect and to build.' },
  '21-10-7': { name: 'Ideals and kindness', ask: 'How do you usually react when others do not share your beliefs?', lesson: 'Hold on to what you believe and stay open; balance reason with understanding.' },
  '21-10-16': { name: 'A gentle faith', ask: 'Are you often hard on yourself when you do not live up to what you believe?', lesson: 'Live your beliefs in a natural way; allow yourself more joy.' },
};
