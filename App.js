import React, { useEffect, useState } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  TextInput, // Import TextInput
} from 'react-native';
import { store } from './src/store';
import { fetchQuestions, answerQuestion, restartGame, fetchCategories } from './src/features/quizSlice'; // Import fetchCategories

// Helper for shuffling answers
const shuffleArray = (array) => {
  // Using Fisher-Yates shuffle algorithm
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

const AppContent = () => {
  const dispatch = useDispatch();
  const {
    questions,
    status,
    currentIndex,
    score,
    gameState,
    error,
    categories, // New: categories from Redux state
    categoriesStatus, // New: categoriesStatus from Redux state
    categoriesError, // New: categoriesError from Redux state
  } = useSelector((state) => state.quiz);

  const [categorySearchTerm, setCategorySearchTerm] = useState(''); // New: State for category search input

  const currentQuestion = questions[currentIndex];

  // New: Fetch categories when component mounts
  useEffect(() => {
    if (categoriesStatus === 'idle') {
      dispatch(fetchCategories());
    }
  }, [categoriesStatus, dispatch]);


  let content;

  if (gameState === 'MENU') {
    // Filter categories based on search term
    const filteredCategories = categories.filter((category) =>
      category.name.toLowerCase().includes(categorySearchTerm.toLowerCase())
    );

    content = (
      <View style={styles.menuContainer}>
        <Text style={styles.title}>Trivia Quiz</Text>
        <Text style={styles.subtitle}>Select a Category:</Text>

        {/* New: Category Search Input */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search categories..."
          placeholderTextColor="#7f8c8d"
          value={categorySearchTerm}
          onChangeText={setCategorySearchTerm}
        />

        {categoriesStatus === 'loading' && (
          <ActivityIndicator size="large" color="#0000ff" style={styles.loadingIndicator} />
        )}
        {categoriesError && <Text style={styles.errorText}>Error fetching categories: {categoriesError}</Text>}

        {/* New: Display fetched categories */}
        {categoriesStatus === 'succeeded' && (
          <ScrollView style={styles.categoryList}>
            <TouchableOpacity
                style={styles.button}
                onPress={() => dispatch(fetchQuestions(''))} // Any Category
              >
                <Text style={styles.buttonText}>Any Category</Text>
            </TouchableOpacity>
            {filteredCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.button}
                onPress={() => dispatch(fetchQuestions(category.id))}
              >
                <Text style={styles.buttonText}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        {status === 'loading' && <ActivityIndicator size="large" color="#0000ff" style={styles.loadingIndicator} />}
        {error && <Text style={styles.errorText}>Error fetching questions: {error}</Text>}
      </View>
    );
  } else if (gameState === 'PLAYING') {
    if (status === 'loading') {
      content = (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Loading Questions...</Text>
        </View>
      );
    } else if (error) {
      content = (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <TouchableOpacity style={styles.button} onPress={() => dispatch(restartGame())}>
            <Text style={styles.buttonText}>Back to Menu</Text>
          </TouchableOpacity>
        </View>
      );
    } else if (currentQuestion) {
      const allAnswers = shuffleArray([
        ...currentQuestion.incorrect_answers,
        currentQuestion.correct_answer,
      ]);

      content = (
        <ScrollView contentContainerStyle={styles.questionCardContainer}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
          <Text style={styles.questionNumber}>
            Question {currentIndex + 1} of {questions.length}
          </Text>
          <View style={styles.answersContainer}>
            {allAnswers.map((answer, index) => (
              <TouchableOpacity
                key={index}
                style={styles.answerButton}
                onPress={() => dispatch(answerQuestion({ selectedAnswer: answer }))}
              >
                <Text style={styles.answerButtonText}>{answer}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      );
    }
  } else if (gameState === 'FINISHED') {
    content = (
      <View style={styles.endScreenContainer}>
        <Text style={styles.endScreenTitle}>Quiz Finished!</Text>
        <Text style={styles.scoreText}>
          You scored {score} out of {questions.length}!
        </Text>
        <TouchableOpacity style={styles.button} onPress={() => dispatch(restartGame())}>
          <Text style={styles.buttonText}>Play Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <SafeAreaView style={styles.container}>{content}</SafeAreaView>;
};

const App = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8', // Light background
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50, // For iOS notch
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 30,
  },
  subtitle: {
    fontSize: 20,
    color: '#34495e',
    marginBottom: 20,
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: '100%', // Take full width
  },
  searchInput: {
    width: '80%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
    color: '#2c3e50',
  },
  categoryList: {
    width: '100%',
    maxHeight: 300, // Limit height to make it scrollable
  },
  button: {
    backgroundColor: '#3498db', // Blue
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginVertical: 10,
    width: '80%',
    alignSelf: 'center', // Center buttons in ScrollView
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingIndicator: {
    marginTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 18,
    color: '#34495e',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#e74c3c', // Red
    textAlign: 'center',
    marginBottom: 20,
  },
  questionCardContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    marginHorizontal: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  questionNumber: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 15,
  },
  questionText: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
    color: '#2c3e50',
  },
  answersContainer: {
    width: '100%',
  },
  answerButton: {
    backgroundColor: '#ecf0f1', // Light grey
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#bdc3c7',
  },
  answerButtonText: {
    fontSize: 16,
    color: '#2c3e50',
    textAlign: 'center',
  },
  endScreenContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  endScreenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 24,
    color: '#34495e',
    marginBottom: 30,
  },
});

export default App;