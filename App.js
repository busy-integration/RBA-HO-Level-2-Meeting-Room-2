import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ---------------------------------------------------------------------------
// Activity database — mood + vibe → ideas
// ---------------------------------------------------------------------------
const activityDatabase = [
  {
    mood: 'happy',
    vibe: 'active',
    ideas: [
      'Go for a bike ride',
      'Try a new sport or class',
      'Organize a group hike',
      'Play frisbee in the park',
      'Hit the gym with upbeat music',
    ],
  },
  {
    mood: 'happy',
    vibe: 'chill',
    ideas: [
      'Have a picnic in the park',
      'Read a feel-good novel',
      'Bake something sweet',
      'Watch a comedy special',
      'Do a puzzle with friends',
    ],
  },
  {
    mood: 'happy',
    vibe: 'social',
    ideas: [
      'Host a dinner party',
      'Play board games with friends',
      'Explore a local market',
      'Karaoke night',
      'Organise a movie marathon',
    ],
  },
  {
    mood: 'sad',
    vibe: 'chill',
    ideas: [
      'Journal your feelings',
      'Watch a comforting film',
      'Make a warm cup of tea and read',
      'Take a slow bath and decompress',
      'Listen to a calming playlist',
    ],
  },
  {
    mood: 'sad',
    vibe: 'active',
    ideas: [
      'Go for a walk in nature',
      'Try a yoga or stretching session',
      'Dance alone to your favourite songs',
      'Do a light workout to shift your energy',
      'Visit a botanical garden',
    ],
  },
  {
    mood: 'sad',
    vibe: 'social',
    ideas: [
      'Call a close friend or family member',
      'Meet a friend for coffee',
      'Join an online community around a hobby',
      'Attend a local support or interest group',
      'Write a letter to someone you appreciate',
    ],
  },
  {
    mood: 'bored',
    vibe: 'active',
    ideas: [
      'Try rock climbing indoors',
      'Learn a new dance style on YouTube',
      'Go on a spontaneous day trip',
      'Sign up for a 5K run',
      'Explore a neighbourhood you have never visited',
    ],
  },
  {
    mood: 'bored',
    vibe: 'chill',
    ideas: [
      'Start a new TV series',
      'Try watercolour or sketching',
      'Reorganise and redecorate your space',
      'Deep dive into a Wikipedia rabbit hole',
      'Build something with LEGO or a craft kit',
    ],
  },
  {
    mood: 'bored',
    vibe: 'social',
    ideas: [
      'Reach out to someone you have not spoken to in a while',
      'Join a local club or class',
      'Attend a free community event',
      'Volunteer for a cause you care about',
      'Start a group chat challenge with friends',
    ],
  },
  {
    mood: 'anxious',
    vibe: 'chill',
    ideas: [
      'Try a 5-minute breathing exercise',
      'Do a guided meditation',
      'Write down three things you are grateful for',
      'Colour or doodle to ground yourself',
      'Make herbal tea and sit in a quiet spot',
    ],
  },
  {
    mood: 'anxious',
    vibe: 'active',
    ideas: [
      'Go for a brisk walk to clear your head',
      'Do a short cardio workout',
      'Practice tai chi or slow yoga',
      'Tidy and organise your environment',
      'Garden or tend to houseplants',
    ],
  },
  {
    mood: 'stressed',
    vibe: 'chill',
    ideas: [
      'Take a screen-free hour',
      'Have a bath with Epsom salts',
      'Listen to a calming audiobook or podcast',
      'Do progressive muscle relaxation',
      'Spend time with a pet',
    ],
  },
  {
    mood: 'stressed',
    vibe: 'active',
    ideas: [
      'Go for a run to burn off tension',
      'Hit a boxing or kickboxing class',
      'Do a challenging HIIT workout',
      'Swim laps at the local pool',
      'Clean the house energetically',
    ],
  },
  {
    mood: 'energetic',
    vibe: 'active',
    ideas: [
      'Train for something — a race, a climb, a competition',
      'Try a new outdoor adventure sport',
      'Join a recreational sports league',
      'Tackle that DIY project you have been putting off',
      'Go surfing, skating, or snowboarding',
    ],
  },
  {
    mood: 'energetic',
    vibe: 'social',
    ideas: [
      'Organise a group outing or adventure',
      'Attend a live event or concert',
      'Start a passion project with a friend',
      'Plan a spontaneous road trip',
      'Host a themed games night',
    ],
  },
  {
    mood: 'creative',
    vibe: 'chill',
    ideas: [
      'Write a short story or poem',
      'Learn a new instrument or song',
      'Start a photography project',
      'Cook a complex recipe from scratch',
      'Make a vision board or collage',
    ],
  },
  {
    mood: 'creative',
    vibe: 'active',
    ideas: [
      'Create an outdoor art installation',
      'Film a short video or reel',
      'Do street photography in the city',
      'Build something with wood or recycled materials',
      'Try improv or stand-up comedy',
    ],
  },
];

// ---------------------------------------------------------------------------
// Fallback ideas when no match is found
// ---------------------------------------------------------------------------
const fallbackIdeas = [
  'Go for a walk',
  'Listen to a podcast',
  'Learn a new skill',
  'Call a friend',
  'Try a new recipe',
];

// ---------------------------------------------------------------------------
// Matching logic — normalise inputs and find the best entry
// ---------------------------------------------------------------------------
function findIdeas(mood, vibe) {
  const normMood = mood.trim().toLowerCase();
  const normVibe = vibe.trim().toLowerCase();

  // Exact match on both fields
  const exact = activityDatabase.find(
    (e) => e.mood === normMood && e.vibe === normVibe,
  );
  if (exact) return { ideas: exact.ideas, matched: true };

  // Partial match — mood contains the keyword or keyword contains the mood
  const moodMatch = activityDatabase.find(
    (e) =>
      normMood.includes(e.mood) ||
      e.mood.includes(normMood) ||
      normVibe.includes(e.vibe) ||
      e.vibe.includes(normVibe),
  );
  if (moodMatch) return { ideas: moodMatch.ideas, matched: true };

  return { ideas: fallbackIdeas, matched: false };
}

// ---------------------------------------------------------------------------
// IdeaCard component
// ---------------------------------------------------------------------------
function IdeaCard({ idea, index }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardBadge}>
        <Text style={styles.cardBadgeText}>{index + 1}</Text>
      </View>
      <Text style={styles.cardText}>{idea}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main App
// ---------------------------------------------------------------------------
export default function App() {
  const [age, setAge] = useState('');
  const [mood, setMood] = useState('');
  const [vibe, setVibe] = useState('');
  const [results, setResults] = useState(null);
  const [matchedLabel, setMatchedLabel] = useState('');

  function handleGetIdeas() {
    if (!mood.trim() && !vibe.trim()) {
      setResults(fallbackIdeas);
      setMatchedLabel('Here are some ideas to get you started:');
      return;
    }

    const { ideas, matched } = findIdeas(mood, vibe);
    setResults(ideas);
    setMatchedLabel(
      matched
        ? `Ideas for your ${mood || 'current'} mood & ${vibe || 'chosen'} vibe:`
        : "No exact match found — here are some timeless ideas:",
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>What Should I Do?</Text>
          <Text style={styles.headerSubtitle}>
            Tell us a little about yourself and we will find the perfect
            activity.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Age</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 28"
            placeholderTextColor="#9ca3af"
            keyboardType="numeric"
            value={age}
            onChangeText={setAge}
            returnKeyType="next"
          />

          <Text style={styles.label}>Mood</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. happy, sad, bored, anxious…"
            placeholderTextColor="#9ca3af"
            value={mood}
            onChangeText={setMood}
            returnKeyType="next"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Desired Vibe</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. chill, active, social, creative…"
            placeholderTextColor="#9ca3af"
            value={vibe}
            onChangeText={setVibe}
            returnKeyType="done"
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleGetIdeas}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>Give Me Ideas</Text>
          </TouchableOpacity>
        </View>

        {/* Results */}
        {results && (
          <View style={styles.results}>
            <Text style={styles.resultsLabel}>{matchedLabel}</Text>
            {results.map((idea, i) => (
              <IdeaCard key={i} idea={idea} index={i} />
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  // Header
  header: {
    backgroundColor: '#4F46E5',
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#c7d2fe',
    lineHeight: 20,
  },

  // Form
  form: {
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#111827',
    marginBottom: 18,
  },
  button: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Results
  results: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  resultsLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 14,
  },

  // Card
  card: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  cardText: {
    flex: 1,
    fontSize: 15,
    color: '#1f2937',
    lineHeight: 21,
  },
});
