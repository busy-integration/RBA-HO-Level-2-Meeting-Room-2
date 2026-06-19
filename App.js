import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

const activityDatabase = [
  {
    mood: 'bored',
    vibe: 'adventurous',
    ideas: [
      'Go on a photo scavenger hunt',
      'Explore a new neighborhood',
      'Try geocaching',
      'Ride your bike somewhere new',
    ],
  },
  {
    mood: 'bored',
    vibe: 'creative',
    ideas: [
      'Make a mini travel vlog',
      'Draw your dream room',
      'Make a short film',
      'Write a story',
      'Create digital art',
      'Design a board game',
    ],
  },
  {
    mood: 'bored',
    vibe: 'social',
    ideas: [
      'Host a game night',
      'Plan a potluck dinner',
      'Start a book club',
      'Organise a neighbourhood clean-up',
    ],
  },
  {
    mood: 'bored',
    vibe: 'relaxed',
    ideas: [
      'Try a new podcast',
      'Read a book from a new genre',
      'Take a long bath with music',
      'Do some gentle yoga',
    ],
  },
  {
    mood: 'bored',
    vibe: 'productive',
    ideas: [
      'Learn a new skill online',
      'Declutter one room',
      'Start a passion project',
      'Cook a meal you\'ve never tried before',
    ],
  },
];

export default function App() {
  const [age, setAge] = useState('');
  const [mood] = useState('bored');
  const [vibe, setVibe] = useState('');
  const [results, setResults] = useState([]);

  const generateIdeas = () => {
    const match = activityDatabase.find(
      (item) =>
        item.mood.toLowerCase() === mood.toLowerCase() &&
        item.vibe.toLowerCase() === vibe.toLowerCase()
    );

    if (match) {
      setResults(match.ideas);
    } else {
      setResults([
        'Call a friend',
        'Try a new recipe',
        'Listen to a podcast',
        'Learn a new skill',
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>What Should I Do?</Text>

        <TextInput
          style={styles.input}
          placeholder="Age"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
        />

        <TextInput
          style={styles.input}
          placeholder="Desired Vibe"
          value={vibe}
          onChangeText={setVibe}
        />

        <TouchableOpacity style={styles.button} onPress={generateIdeas}>
          <Text style={styles.buttonText}>Give Me Ideas</Text>
        </TouchableOpacity>

        {results.map((idea, index) => (
          <View key={index} style={styles.card}>
            <Text>{idea}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
  },
  button: {
    backgroundColor: '#4F46E5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#f3f4f6',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
});
