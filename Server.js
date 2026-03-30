const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the Public directory
app.use(express.static(path.join(__dirname, 'Public')));

// Questions database - 4 options per question
const questionsDB = [
  // ---- JAVASCRIPT ----
  { subject: 'JS', level: 'easy',   question: 'What does JS stand for?',                          options: ['JavaSource', 'JavaScript', 'JungleScript', 'JavaStyle'],           answer: 1 },
  { subject: 'JS', level: 'easy',   question: 'Inside which HTML element do we put JavaScript?',  options: ['<script>', '<javascript>', '<js>', '<code>'],                       answer: 1 },
  { subject: 'JS', level: 'easy',   question: 'How do you write "Hello World" in an alert box?',  options: ['msgBox("Hello")', 'alert("Hello World")', 'msg("Hello")', 'print("Hello")'], answer: 1 },
  { subject: 'JS', level: 'medium', question: 'Which is a JavaScript framework?',                  options: ['Laravel', 'React', 'Django', 'Flask'],                             answer: 1 },
  { subject: 'JS', level: 'medium', question: 'How do you create a function in JavaScript?',       options: ['function = myFn()', 'function myFn()', 'fn myFn()', 'def myFn()'],   answer: 1 },
  { subject: 'JS', level: 'medium', question: 'How does a WHILE loop start in JavaScript?',        options: ['while i=1 to 10', 'while (i<=10; i++)', 'while (i<=10)', 'loop(i<=10)'], answer: 2 },
  { subject: 'JS', level: 'hard',   question: 'What is a closure in JavaScript?',                  options: ['A way to close browser', 'A blocked scope', 'Inner function accessing outer scope', 'A CSS technique'], answer: 2 },
  { subject: 'JS', level: 'hard',   question: 'How to empty an array called "myArray"?',           options: ['myArray = []', 'myArray.length = 0', 'Both are correct', 'myArray.clear()'], answer: 2 },
  { subject: 'JS', level: 'hard',   question: 'Which keyword declares a block-scoped variable?',   options: ['var', 'global', 'dynamic', 'let'],                                 answer: 3 },
  { subject: 'JS', level: 'hard',   question: 'What does the map() method return?',                options: ['A single value', 'Undefined', 'A new array', 'A boolean'],          answer: 2 },

  // ---- MATH ----
  { subject: 'Math', level: 'easy',   question: '2 + 2 = ?',                             options: ['3', '5', '4', '6'],                                         answer: 2 },
  { subject: 'Math', level: 'easy',   question: '10 - 4 = ?',                            options: ['5', '6', '7', '4'],                                         answer: 1 },
  { subject: 'Math', level: 'easy',   question: '3 * 3 = ?',                             options: ['6', '12', '9', '8'],                                        answer: 2 },
  { subject: 'Math', level: 'medium', question: 'Square root of 144?',                   options: ['10', '14', '11', '12'],                                     answer: 3 },
  { subject: 'Math', level: 'medium', question: 'What is 15% of 200?',                   options: ['20', '40', '25', '30'],                                     answer: 3 },
  { subject: 'Math', level: 'medium', question: '12 * 12 = ?',                           options: ['124', '142', '144', '148'],                                 answer: 2 },
  { subject: 'Math', level: 'hard',   question: 'What is the integral of 2x?',           options: ['2x^2', 'x', 'x^2 + C', '2x'],                             answer: 2 },
  { subject: 'Math', level: 'hard',   question: 'What is the derivative of sin(x)?',     options: ['-cos(x)', '-sin(x)', 'tan(x)', 'cos(x)'],                  answer: 3 },
  { subject: 'Math', level: 'hard',   question: 'Log base 10 of 100?',                   options: ['10', '1', '3', '2'],                                       answer: 3 },
  { subject: 'Math', level: 'hard',   question: 'What is the area of a circle?',         options: ['2 * pi * r', 'pi * d', 'pi * r^2', 'pi * r^3'],           answer: 2 },

  // ---- SCIENCE ----
  { subject: 'Science', level: 'easy',   question: 'What is the chemical formula for water?',              options: ['O2', 'H2O', 'CO2', 'H2O2'],                                     answer: 1 },
  { subject: 'Science', level: 'easy',   question: 'What do mammals breathe?',                              options: ['Carbon Dioxide', 'Nitrogen', 'Helium', 'Oxygen'],               answer: 3 },
  { subject: 'Science', level: 'easy',   question: 'Largest planet in our solar system?',                   options: ['Earth', 'Saturn', 'Jupiter', 'Mars'],                           answer: 2 },
  { subject: 'Science', level: 'medium', question: 'Which planet is closest to the Sun?',                   options: ['Venus', 'Mars', 'Mercury', 'Earth'],                            answer: 2 },
  { subject: 'Science', level: 'medium', question: 'What is the powerhouse of the cell?',                   options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Body'],            answer: 2 },
  { subject: 'Science', level: 'medium', question: 'What is the atomic number of Carbon?',                  options: ['12', '14', '4', '6'],                                           answer: 3 },
  { subject: 'Science', level: 'hard',   question: 'What is the speed of light?',                           options: ['150,000 km/s', '1,000 km/s', '300,000 km/s', '500,000 km/s'],  answer: 2 },
  { subject: 'Science', level: 'hard',   question: 'Most abundant gas in Earth\'s atmosphere?',             options: ['Oxygen', 'Carbon Dioxide', 'Hydrogen', 'Nitrogen'],             answer: 3 },
  { subject: 'Science', level: 'hard',   question: 'Who proposed the theory of relativity?',                options: ['Newton', 'Bohr', 'Hawking', 'Einstein'],                         answer: 3 },
  { subject: 'Science', level: 'hard',   question: 'What is absolute zero?',                                options: ['0 Celsius', '0 Fahrenheit', '0 Kelvin', '-100 Celsius'],        answer: 2 }
];

let leaderboard = [];

// Helper: Fisher-Yates shuffle
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

app.get('/questions', (req, res) => {
  const { level, subject } = req.query;
  let filtered = questionsDB;

  if (subject && subject.toLowerCase() !== 'all') {
    filtered = filtered.filter(q => q.subject.toLowerCase() === subject.toLowerCase());
  }

  if (level && level.toLowerCase() !== 'all') {
    const exactLevel = filtered.filter(q => q.level.toLowerCase() === level.toLowerCase());
    // Fallback if not enough questions at that level
    filtered = exactLevel.length >= 5 ? exactLevel : filtered;
  }

  // 1. Shuffle question ORDER
  filtered = shuffle(filtered).slice(0, 10);

  // 2. Shuffle OPTIONS within each question, keeping answer index updated
  filtered = filtered.map(q => {
    const correctAnswerText = q.options[q.answer];

    // Create an array of options with their indices, shuffle it
    const indexed = q.options.map((opt, i) => ({ opt, i }));
    const shuffled = shuffle(indexed);

    const newOptions = shuffled.map(o => o.opt);
    const newAnswer = shuffled.findIndex(o => o.opt === correctAnswerText);

    return { ...q, options: newOptions, answer: newAnswer };
  });

  res.json(filtered);
});

app.post('/leaderboard', (req, res) => {
  const { name, score } = req.body;
  leaderboard.push({ name, score });
  leaderboard.sort((a, b) => b.score - a.score);
  res.json(leaderboard.slice(0, 10)); // return top 10
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'Index.html'));
});

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}
module.exports = app;