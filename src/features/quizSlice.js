import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { decode } from 'html-entities'; // For decoding HTML entities

const initialState = {
  questions: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  currentIndex: 0,
  score: 0,
  gameState: 'MENU', // 'MENU' | 'PLAYING' | 'FINISHED'
  error: null,

  categories: [],
  categoriesStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  categoriesError: null,
};

// Async thunk to fetch questions
export const fetchQuestions = createAsyncThunk(
  'quiz/fetchQuestions',
  async (categoryId = '') => {
    const amount = 10;
    const type = 'multiple';
    let url = `https://opentdb.com/api.php?amount=${amount}&type=${type}`;
    if (categoryId) {
      url += `&category=${categoryId}`;
    }
    const response = await axios.get(url);
    // Decode HTML entities for all question and answer strings
    const decodedResults = response.data.results.map(question => ({
      ...question,
      question: decode(question.question),
      correct_answer: decode(question.correct_answer),
      incorrect_answers: question.incorrect_answers.map(ans => decode(ans)),
    }));
    return decodedResults;
  }
);

// Async thunk to fetch categories
export const fetchCategories = createAsyncThunk(
  'quiz/fetchCategories',
  async () => {
    const response = await axios.get('https://opentdb.com/api_category.php');
    return response.data.trivia_categories;
  }
);


const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    answerQuestion: (state, action) => {
      const { selectedAnswer } = action.payload;
      const currentQuestion = state.questions[state.currentIndex];
      if (selectedAnswer === currentQuestion.correct_answer) {
        state.score += 1;
      }
      state.currentIndex += 1;
      if (state.currentIndex >= state.questions.length) {
        state.gameState = 'FINISHED';
      }
    },
    restartGame: (state) => {
      // Reset only quiz-specific state, preserve categories
      state.questions = [];
      state.status = 'idle';
      state.currentIndex = 0;
      state.score = 0;
      state.gameState = 'MENU';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.questions = action.payload;
        state.currentIndex = 0;
        state.score = 0;
        state.gameState = 'PLAYING';
        state.error = null;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
        state.gameState = 'MENU'; // Go back to menu on error, or stay on menu if error during initial fetch
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = 'loading';
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = 'succeeded';
        state.categories = action.payload;
        state.categoriesError = null;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categoriesStatus = 'failed';
        state.categoriesError = action.error.message;
      });
  },
});

export const { answerQuestion, restartGame } = quizSlice.actions;
export default quizSlice.reducer;