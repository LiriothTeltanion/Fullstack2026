/* Original exercise glyph library: curated subject mapping and lesson accents. */
(function () {
'use strict';
const glyphs = Object.freeze({
  "text": "M8 8h22M8 14h17M8 20h22M8 26h13",
  "code": "M13 12l-6 7 6 7m12-14 6 7-6 7M21 9l-5 21",
  "calendar": "M8 10h22v20H8zM8 16h22M14 7v6m10-6v6m-10 9h3m5 0h3m-11 5h3",
  "terminal": "M6 9h26v21H6zM11 15l5 5-5 5m8 0h7",
  "lock": "M11 17h16v13H11zM15 17v-5a4 4 0 018 0v5M19 23v3",
  "cake": "M7 26h24v4H7zM10 20h18v6H10zM13 15v5m6-5v5m6-5v5M13 12l1-2m5 2 1-2m5 2 1-2",
  "list": "M9 10h3m4 0h14M9 18h3m4 0h14M9 26h3m4 0h14",
  "collection": "M8 8h8v8H8zM22 8h8v8h-8zM8 22h8v8H8zM22 22h8v8h-8z",
  "repeat": "M9 14a11 11 0 0119 1M24 10l5 5 2-6M29 26a11 11 0 01-19-1M14 30l-5-5-2 6",
  "loop": "M10 18a7 7 0 0112-5l8 8M30 13v8h-8M28 26a7 7 0 01-12 0l-8-8M8 26v-8h8",
  "count": "M10 12l-3 15m9-15-3 15m9-15-3 15m9-15-3 15M8 25l21-11",
  "cipher": "M9 13h20v16H9zM12 13v-4h14v4M14 20h3m4 0h3m-10 5h10",
  "dictionary": "M10 8h18v22H10zM14 8v22m4-14h6m-6 5h6",
  "wallet": "M7 11h23v18H7zM7 16h23M23 20h9v6h-9z",
  "car": "M8 18l4-8h14l4 8M6 18h26v10H6zM10 28v3m18-3v3M10 22h3m12 0h3",
  "chart": "M8 8v22h23M12 25v-5m7 5V13m7 12v-9",
  "reverse": "M30 13H9l5-5M9 13l5 5M8 25h21l-5-5m5 5-5 5",
  "math": "M9 13h10m-5-5v10M24 10l6 6m0-6-6 6M9 26h10m5-3h7m-7 5h7",
  "coffee": "M8 16h19v8a5 5 0 01-5 5h-9a5 5 0 01-5-5zM27 19h3a3 3 0 010 6h-3M12 12q3-3 0-6m7 6q3-3 0-6",
  "grid": "M7 7h24v24H7zM15 7v24m8-24v24M7 15h24M7 23h24",
  "function": "M11 12h9M15 12l-4 19M15 17h11m-5 0 5 9m0-9-5 9",
  "radio": "M8 11h22v19H8zM11 11l17-6M13 16h13M13 20v5m5-5v5m5-5v5",
  "pair": "M8 10h10v8H8zM20 22h10v8H20zM18 14l10 5M14 18l7 7",
  "sort": "M10 11h8m-8 7h13m-13 7h18M29 9v18m-4-4 4 4 4-4",
  "star": "M19 6l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1z",
  "hangman": "M7 30h24M12 30V7h15v5M24 12h6v6h-6zM27 18v5M8 24h11",
  "copy": "M8 8h17v17H8zM13 25v6h17V14h-5",
  "window": "M6 8h26v23H6zM6 14h26M10 11h2m3 0h2M10 20h8m-8 5h14",
  "tictactoe": "M14 7v24m10-24v24M7 14h24M7 24h24M8 8l4 4m0-4-4 4m9 6 4 4m0-4-4 4M26 26h4v4h-4z",
  "fibonacci": "M7 30h6v-6h-6zM13 30h10V20H13zM23 30h9V11h-9M7 24V7h16",
  "farm": "M6 18l13-11 13 11v13H6zM14 31V21h10v10M19 11v4",
  "paw": "M11 14q-4-5 0-7t4 7m5 0q-3-7 1-7t3 7m5 5q-1-6 3-5t-3 5M10 24q9-13 18 0 3 7-5 7l-4-3-4 3q-8 0-5-7",
  "circle": "M19 7a12 12 0 100 24 12 12 0 000-24zm0 12 10-6M19 19v-7",
  "phone": "M13 6h12v26H13zM16 9h6m-5 20h4",
  "dna": "M10 7c0 11 18 13 18 24M28 7c0 11-18 13-18 24M12 10h14M14 15h10M14 23h10M12 28h14",
  "pages": "M10 8h21v20H10zM7 12v19h20M14 13h13m-13 5h10m-10 5h11",
  "tree": "M15 6h8v8h-8zM7 24h8v8H7zM23 24h8v8h-8zM19 14v5M11 24v-5h16v5",
  "bank": "M5 14l14-8 14 8H5zM9 18v10m7-10v10m7-10v10m7-10v10M5 31h28",
  "translate": "M6 9h15v14H6zM12 23v7l6-4M10 19l4-6 4 6M23 15h9v16H21M24 20h5m-4 2 4 5",
  "user": "M19 7a5 5 0 100 10 5 5 0 000-10zM8 31v-4a11 11 0 0122 0v4z",
  "users": "M13 8a4 4 0 100 8 4 4 0 000-8zm12 2a4 4 0 100 8M5 28v-4a8 8 0 0116 0v4M25 20a7 7 0 017 7v2",
  "cube": "M19 6l12 7v13l-12 6-12-6V13zM7 13l12 7 12-7M19 20v12",
  "clock": "M19 7a12 12 0 100 24 12 12 0 000-24zm0 5v7l6 4",
  "thermometer": "M15 24V10a4 4 0 018 0v14a7 7 0 11-8 0zm4-9v12",
  "file": "M11 6h12l6 6v20H11zM23 6v7h6M15 19h10m-10 5h10",
  "heart": "M19 30S5 21 7 13q3-9 12 0 9-9 12 0c2 8-12 17-12 17z",
  "dice": "M8 8h22v22H8zM13 13h1m10 0h1m-6 6h1m-7 6h1m10 0h1",
  "timer": "M14 6h10m-5 0v5M19 11a11 11 0 100 22 11 11 0 000-22zm0 5v7l5 3M29 12l3-3",
  "cards": "M7 13l18-6 6 21-18 5zM14 8l5 8m-5 0 4-3M15 22l6-6 4 8z",
  "game": "M11 14h16l6 13q-1 5-6 1l-5-5h-6l-5 5q-5 4-6-1zM11 17v7m-3-3h6m12-2h1m3 4h1",
  "weather": "M12 22a8 8 0 116-14M7 10l-3-3M14 3V1M23 6l3-3M13 29h16a5 5 0 000-10 8 8 0 00-15-1 6 6 0 00-1 11z",
  "plane": "M19 6l3 10 10 7v3l-10-3v6l4 3h-14l4-3v-6l-10 3v-3l10-7z",
  "syringe": "M12 26l13-13 5 5-13 13zM23 11l9 9m-2-9 4 4M13 28l-6 6M17 21l3 3",
  "meme": "M6 8h26v23H6zM12 15h14m-12 8q5 6 10 0M12 28h14",
  "branch": "M10 9v20M10 20h12q7 0 7-7v-4M7 6h6v6H7zM26 6h6v6h-6zM7 26h6v6H7z",
  "planet": "M19 8a11 11 0 100 22 11 11 0 000-22zM5 23q14-14 27-10 5 5-26 14z",
  "form": "M8 7h22v24H8zM12 13h14v5H12zM12 22h14v5H12z",
  "animation": "M8 10h10v10H8zM20 20h10v10H20zM20 9h10v10m-4-6 4 6-6-1",
  "calculator": "M10 6h18v26H10zM14 10h10v5H14zM14 20h1m8 0h1m-10 5h1m8 0h1m-10 4h1m8 0h1",
  "book": "M5 9h9q5 0 5 4 0-4 5-4h9v20h-9q-5 0-5 3-1-3-5-3H5zM19 13v19",
  "basket": "M6 14h26l-4 16H10zM11 14l5-8m11 8-5-8M15 20v5m8-5v5",
  "todo": "M8 8h22v23H8zM12 15l2 2 4-5m3 3h5M12 24l2 2 4-5m3 3h5",
  "drum": "M7 15h24v14H7zM7 20h24M12 20l4 9m4-9 4 9M9 6l20 8m0-8L9 14",
  "palette": "M19 7a12 12 0 10 0 24h5q5-1 3-5l-5-2q-2-3 4-4 6 0 5-5-2-8-12-8zm-6 7h1m6-3h1m-8 10h1",
  "drag": "M6 6h13v13H6zM23 23h10v10H23zM13 13l15 15m-7-3 7 3-3-7",
  "filter": "M6 8h26L23 19v10l-8 3V19z",
  "bird": "M6 21q10-2 12-9 9-4 11 5l5 2-6 3q-6 11-22 6zM13 22l8-6",
  "check": "M8 19l7 7L31 9M6 7h25v25H6z",
  "quote": "M7 11h11v11l-6 6m8-17h11v11l-6 6M7 21v-10m13 10v-10",
  "chain": "M12 23l-3-3a6 6 0 010-8l5-5a6 6 0 018 0l3 3M26 15l3 3a6 6 0 010 8l-5 5a6 6 0 01-8 0l-3-3M14 24l10-10",
  "cloud": "M7 25a6 6 0 014-11 8 8 0 0115 0 6 6 0 010 12H7zM19 14v8m-4-4 4 4 4-4",
  "sunrise": "M7 23h24M11 23a8 8 0 0116 0M19 5v4M7 10l3 3m21-3-3 3M10 29h18",
  "money": "M7 11h24v16H7zM19 15v8m-4-4h8M11 7h16M11 31h16",
  "music": "M13 23V9l16-3v14M13 13l16-3M13 23a5 5 0 10-5 5q5 0 5-5zm16-3a5 5 0 10-5 5q5 0 5-5z",
  "lightning": "M21 5L8 21h10l-1 12 13-18H20z",
  "leaf": "M7 29q-1-21 24-22-2 23-19 22zM9 31 25 13",
  "robot": "M8 11h22v18H8zM19 5v6M6 17H3m29 0h3M13 17h2m8 0h2M14 23h10",
  "video": "M6 9h26v20H6zM16 14l9 5-9 5z",
  "type": "M6 10h16m-8 0v19m-5 0h10M22 17h10m-5 0v12",
  "shield": "M19 6l12 5v10q-2 7-12 12Q9 28 7 21V11zM13 19l4 4 8-9",
  "image": "M7 8h24v22H7zM11 14h5v5h-5zM7 27l9-8 6 5 4-5 5 6",
  "vote": "M7 19h24v12H7zM13 19V9h12v10M16 13l2 2 4-4",
  "route": "M8 8h8v8H8zM23 23h8v8h-8zM12 16v11h11M19 23l4 4-4 4",
  "server": "M7 8h24v9H7zM7 21h24v9H7zM11 12h2m-2 13h2M18 12h9m-9 13h9",
  "notes": "M9 8h20v23H9zM13 13h12m-12 5h12m-12 5h9M9 11H6m3 7H6m3 7H6",
  "quiz": "M7 8h24v23H7zM14 15q2-7 8-4 5 4-3 8v2m0 5h1",
  "kanban": "M6 7h26v24H6zM15 7v24m8-24v24M9 12h3v7H9zM18 13h3v8h-3zM26 12h3v6h-3z",
  "rocket": "M19 6q10 5 10 16l-10 7-10-7Q9 11 19 6zM15 16h8v6h-8zM12 27l-4 5m18-5 4 5m-11-3v5",
  "map": "M6 10l9-3 8 3 9-3v22l-9 3-8-3-9 3zM15 7v22m8-19v22",
  "table": "M6 8h26v23H6zM6 15h26M6 23h26M15 15v16m8-16v16",
  "puzzle": "M7 7h9v5q3 5 6 0V7h9v9h-5q-5 3 0 6h5v9h-9v-5q-3-5-6 0v5H7v-9h5q5-3 0-6H7z",
  "package": "M6 12l13-6 13 6v15l-13 5-13-5zM6 12l13 7 13-7M19 19v13M13 9l13 7",
  "folder": "M6 11h10l4 4h12v15H6zM6 11V8h10l4 3",
  "chat": "M6 8h23v16H15l-7 5v-5H6zM11 13h13m-13 5h10M29 17h4v13h-8",
  "rss": "M8 28h2v2H8zM8 19a11 11 0 0111 11M8 10a20 20 0 0120 20",
  "microphone": "M15 8h8v15h-8zM11 19v3a8 8 0 0016 0v-3M19 30v4m-5 0h10",
  "upload": "M6 23v8h26v-8M19 6v20m-8-12 8-8 8 8"
});
const topics = Object.freeze({
 "Week1Python/Day1StartingwithPython/DailyChallenge/BuildUpAString": [
  "text",
  "String builder"
 ],
 "Week1Python/Day1StartingwithPython/Exercises/ExercisesXP": [
  "code",
  "Python fundamentals"
 ],
 "Week1Python/Day1StartingwithPython/Exercises/ExercisesXPGold": [
  "calendar",
  "Print and month seasons"
 ],
 "Week1Python/Day1StartingwithPython/Exercises/ExercisesXPNinja": [
  "terminal",
  "Python terminal and logic"
 ],
 "Week1Python/Day1StartingwithPython/Exercises/RemoteExercisePasswordChecker": [
  "lock",
  "Password validation"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/DailyChallenge/GoldHappyBirthday": [
  "cake",
  "Birthday cake and candles"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/DailyChallenge/ListAndStrings": [
  "list",
  "Lists and repeated letters"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/Exercises/ExercisesXP": [
  "collection",
  "Sets, tuples and loops"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/Exercises/ExercisesXPGold": [
  "repeat",
  "Loop and list challenges"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/Exercises/ExercisesXPNinja": [
  "loop",
  "Advanced Python iteration"
 ],
 "Week1Python/Day2ListsIteratingAndFormattingData/Exercises/RemoteExerciseTrickyCounter": [
  "count",
  "Directional counter"
 ],
 "Week1Python/Day3Dictionaries/DailyChallenge/CaesarCypher": [
  "cipher",
  "Caesar cipher"
 ],
 "Week1Python/Day3Dictionaries/DailyChallenge/Dictionaries": [
  "dictionary",
  "Dictionary character positions"
 ],
 "Week1Python/Day3Dictionaries/Exercises/ExercisesXP": [
  "wallet",
  "Dictionary and cinema bill"
 ],
 "Week1Python/Day3Dictionaries/Exercises/ExercisesXPGold": [
  "calendar",
  "Birthday lookups"
 ],
 "Week1Python/Day3Dictionaries/Exercises/ExercisesXPNinja": [
  "car",
  "Car manufacturers"
 ],
 "Week1Python/Day3Dictionaries/Exercises/ExercisesXPPlus": [
  "chart",
  "Scores and letter grades"
 ],
 "Week1Python/Day3Dictionaries/Exercises/RemoteExerciseListComprehension": [
  "list",
  "List comprehension"
 ],
 "Week1Python/Day3Dictionaries/Exercises/TimedChallenge1": [
  "reverse",
  "Reverse sentence"
 ],
 "Week1Python/Day3Dictionaries/Exercises/TimedChallenge2": [
  "math",
  "Perfect number"
 ],
 "Week1Python/Day4Functions/DailyChallenge/CoffeeShopMenuManager": [
  "coffee",
  "Coffee shop menu"
 ],
 "Week1Python/Day4Functions/DailyChallenge/SolveTheMatrix": [
  "grid",
  "Decode letter matrix"
 ],
 "Week1Python/Day4Functions/Exercises/ExercisesXP": [
  "function",
  "Reusable functions"
 ],
 "Week1Python/Day4Functions/Exercises/ExercisesXPGold": [
  "calendar",
  "Retirement and arithmetic"
 ],
 "Week1Python/Day4Functions/Exercises/ExercisesXPNinja": [
  "radio",
  "Name and Morse translation"
 ],
 "Week1Python/Day4Functions/Exercises/TimedChallenge1": [
  "count",
  "Character occurrence"
 ],
 "Week1Python/Day5MiniProject/DailyChallenge/AdvancedAlgorithm": [
  "pair",
  "Two-sum algorithm"
 ],
 "Week1Python/Day5MiniProject/DailyChallenge/Challenges": [
  "sort",
  "String sorting and longest word"
 ],
 "Week1Python/Day5MiniProject/Exercises/Challenges1": [
  "code",
  "Python fundamentals review"
 ],
 "Week1Python/Day5MiniProject/Exercises/Challenges2": [
  "star",
  "Star patterns and sorting"
 ],
 "Week1Python/Day5MiniProject/Exercises/Hangman": [
  "hangman",
  "Hangman"
 ],
 "Week1Python/Day5MiniProject/Exercises/RemoteExerciseFindDuplicates": [
  "copy",
  "Find duplicates"
 ],
 "Week1Python/Day5MiniProject/Exercises/RemoteExerciseOurFirstGUI": [
  "window",
  "First Tkinter window"
 ],
 "Week1Python/Day5MiniProject/Exercises/TicTacToe": [
  "tictactoe",
  "Tic-tac-toe"
 ],
 "Week1Python/RemoteLearningPython/Exercises/Fibonacci": [
  "fibonacci",
  "Fibonacci sequence"
 ],
 "Week2OOP/Day1IntroductiontoOOP/DailyChallenge": [
  "farm",
  "Farm class and animals"
 ],
 "Week2OOP/Day1IntroductiontoOOP/Exercises/ExercisesXP": [
  "paw",
  "Cat, dog, song and zoo classes"
 ],
 "Week2OOP/Day1IntroductiontoOOP/Exercises/ExercisesXPGold": [
  "circle",
  "Circle, list and restaurant classes"
 ],
 "Week2OOP/Day1IntroductiontoOOP/Exercises/ExercisesXPNinja": [
  "phone",
  "Phone calls and messages"
 ],
 "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/DailyChallenge/DNA": [
  "dna",
  "DNA evolution"
 ],
 "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/DailyChallenge/Pagination": [
  "pages",
  "Pagination"
 ],
 "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/Exercises/ExercisesXP": [
  "tree",
  "Inheritance and polymorphism"
 ],
 "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/Exercises/ExercisesXPGold": [
  "bank",
  "Bank account inheritance"
 ],
 "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/Exercises/ExercisesXPNinja": [
  "grid",
  "Conway’s Game of Life"
 ],
 "Week2OOP/Day3OOPandModules/DailyChallenge/Circle": [
  "circle",
  "Circle geometry"
 ],
 "Week2OOP/Day3OOPandModules/DailyChallenge/Translator": [
  "translate",
  "French-English translator"
 ],
 "Week2OOP/Day3OOPandModules/DailyChallenge/UserInfo": [
  "user",
  "User records and sorting"
 ],
 "Week2OOP/Day3OOPandModules/Exercises/ExercisesXP": [
  "cube",
  "Dunder methods and modules"
 ],
 "Week2OOP/Day3OOPandModules/Exercises/ExercisesXPGold": [
  "clock",
  "Date, regex and secrets"
 ],
 "Week2OOP/Day3OOPandModules/Exercises/ExercisesXPNinja": [
  "thermometer",
  "Temperature converter classes"
 ],
 "Week2OOP/Day3OOPandModules/Exercises/RemoteExerciseExtendingList": [
  "list",
  "Extending built-in list"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/DailyChallenge/TextAnalysis": [
  "text",
  "Text analysis"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/Exercises/ExercisesXP": [
  "file",
  "Random sentences and JSON"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/Exercises/ExercisesXPGold": [
  "coffee",
  "JSON restaurant menu"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/Exercises/ExercisesXPNinja": [
  "heart",
  "Menu validation and regex"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/Exercises/SysGuessGame": [
  "dice",
  "Number guessing"
 ],
 "Week2OOP/Day4PythonFileIOJSONandAPI/Exercises/TranslatorUsingFiles": [
  "translate",
  "Translate text files"
 ],
 "Week2OOP/Day5MiniProject/DailyChallenge/Modules": [
  "timer",
  "Page load timer"
 ],
 "Week2OOP/Day5MiniProject/DailyChallenge/OOPQuiz": [
  "cards",
  "Object-oriented quiz and deck"
 ],
 "Week2OOP/Day5MiniProject/Exercises/AnagramChecker": [
  "text",
  "Anagram checker"
 ],
 "Week2OOP/Day5MiniProject/Exercises/RockPaperScissors": [
  "game",
  "Rock paper scissors"
 ],
 "Week2OOP/Day5MiniProject/Exercises/WeatherApp": [
  "weather",
  "Weather application"
 ],
 "Week2OOP/RemoteLearningOOP/DailyChallenge/AirManagement": [
  "plane",
  "Airline management"
 ],
 "Week2OOP/RemoteLearningOOP/Exercises/MiniProjectVaccines": [
  "syringe",
  "Vaccine priority queue"
 ],
 "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/JuniorDeveloperAssignment": [
  "meme",
  "Meme REST API"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/Exercises/ExercisesXP": [
  "collection",
  "JavaScript arrays and loops"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/Exercises/ExercisesXPGold": [
  "branch",
  "Conditionals and objects"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/Exercises/ExercisesXPNinja": [
  "chart",
  "BMI and grade comparison"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/DailyChallenge/DailyChallengeNotBad": [
  "text",
  "Replace not bad"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/DailyChallenge/DailyChallengeStars": [
  "star",
  "Star triangle"
 ],
 "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/DailyChallenge/BubbleSort": [
  "sort",
  "Bubble sort"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/Exercises/ExercisesXP": [
  "window",
  "Functions and DOM"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/Exercises/ExercisesXPGold": [
  "grid",
  "String methods and table diagonal"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/Exercises/ExercisesXPNinja": [
  "calendar",
  "Calendar and JavaScript functions"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/Exercises/BuildFacebook1": [
  "user",
  "Single-account mock newsfeed"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/Exercises/BuildFacebook2": [
  "users",
  "Multi-account mock newsfeed"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/DailyChallenge/DailyChallengePlanets": [
  "planet",
  "Solar system and moons"
 ],
 "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/DailyChallenge/WordsInTheStars": [
  "star",
  "Words in a star frame"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/Exercises/ExercisesXP": [
  "form",
  "Articles, forms and events"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/Exercises/ExercisesXPAnimations": [
  "animation",
  "Timers and moving boxes"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/Exercises/ExercisesXPGold": [
  "form",
  "Dynamic form construction"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/Exercises/ExercisesXPNinja": [
  "calculator",
  "Tip calculator and email validation"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/DailyChallenge/Letters": [
  "text",
  "Letters-only input"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/DailyChallenge/TellTheStory": [
  "book",
  "Mad Libs story builder"
 ],
 "Week3JavaScriptandDOM/Day3LearningDOMEvents/Exercises/MiniProjectCreateaSignInForm": [
  "lock",
  "Sign-in and registration forms"
 ],
 "Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/Exercises/ExercisesXP": [
  "function",
  "Scope and arrow functions"
 ],
 "Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/Exercises/ExercisesXPGold": [
  "tree",
  "Closures and currying"
 ],
 "Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/Exercises/ExercisesXPNinja": [
  "text",
  "Merge words function"
 ],
 "Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/DailyChallenge/Groceries": [
  "basket",
  "Groceries and references"
 ],
 "Week3JavaScriptandDOM/Day5MiniProject/DailyChallenge/TodoList": [
  "todo",
  "To-do list"
 ],
 "Week3JavaScriptandDOM/Day5MiniProject/Exercises/drumset-mini": [
  "drum",
  "Browser drum kit"
 ],
 "Week3JavaScriptandDOM/Day5MiniProject/Exercises/MiniProjectColoringGame": [
  "palette",
  "Pixel coloring board"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/OptionalJSExercises": [
  "text",
  "Optional string exercises"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise1_todo": [
  "todo",
  "Filtered to-do list"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise2_color_guess": [
  "palette",
  "Color guessing"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise3_calculator": [
  "calculator",
  "Pocket calculator"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise4_whack_a_mole": [
  "game",
  "Whack-a-mole hamster"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP2/exercise1_timer": [
  "timer",
  "Timer practice"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP2/exercise2_move_box": [
  "animation",
  "Move the box"
 ],
 "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP2/exercise3_drag_drop": [
  "drag",
  "Drag and drop"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXP": [
  "form",
  "Forms and JSON"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPNinja": [
  "filter",
  "Map, filter and reduce"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPNinja2": [
  "game",
  "Array methods on games"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/DailyChallenge/CarInventory": [
  "car",
  "Car inventory"
 ],
 "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/Exercises/ExercisesXPGold": [
  "cube",
  "Object reports and spread"
 ],
 "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/Exercises/ExercisesXPNinja": [
  "bird",
  "Classes and bird constructors"
 ],
 "Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/Exercises/ExercisesXP": [
  "form",
  "GET, POST and JSON"
 ],
 "Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/Exercises/ExercisesXPGold": [
  "user",
  "Form result page"
 ],
 "Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/DailyChallenge/HTMLForm": [
  "form",
  "HTML name form"
 ],
 "Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/DailyChallenge/TrueOrFalse": [
  "check",
  "Truthy validation"
 ],
 "Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/Exercises/RandomQuoteGenerator": [
  "quote",
  "Random quote generator"
 ],
 "Week4AdvAsynchronousJavaScript/Day4AsynchronousJavaScript/Exercises/ExercisesXP": [
  "chain",
  "Promise basics"
 ],
 "Week4AdvAsynchronousJavaScript/Day4AsynchronousJavaScript/Exercises/ExercisesXPGold": [
  "timer",
  "Timed promises"
 ],
 "Week4AdvAsynchronousJavaScript/Day4AsynchronousJavaScript/DailyChallenge/PlayWithWords": [
  "radio",
  "Word sorting and Morse promises"
 ],
 "Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/Exercises/ExercisesXP": [
  "cloud",
  "Fetch API practice"
 ],
 "Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/Exercises/ExercisesXPGold": [
  "cloud",
  "REST requests"
 ],
 "Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/Exercises/ExercisesXPNinja": [
  "timer",
  "Fetch caching and timeouts"
 ],
 "Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/DailyChallenge/GifsReference": [
  "meme",
  "Giphy random GIF"
 ],
 "Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/DailyChallenge/PromiseAll": [
  "sunrise",
  "Parallel sunrise requests"
 ],
 "Week5MiniProjectAndTypeScript/Day1MiniProject/DailyChallenge/CurrencyConverter": [
  "money",
  "Currency conversion"
 ],
 "Week5MiniProjectAndTypeScript/Day1MiniProject/Exercises/Pokedex": [
  "game",
  "Pokédex"
 ],
 "Week5MiniProjectAndTypeScript/Day1MiniProject/StarWarsWebApp": [
  "planet",
  "Star Wars character finder"
 ],
 "Week13WebDevelopmentBasics/Day1HTMLAndCSS/Exercises/LandingPage": [
  "music",
  "Music practice landing"
 ],
 "Week13WebDevelopmentBasics/Day1HTMLAndCSS/DailyChallenge/Avengers": [
  "lightning",
  "Thor CSS artwork"
 ],
 "Week13WebDevelopmentBasics/Day2GitAndGitHub/Exercises/LoginPage": [
  "lock",
  "Study Hub login"
 ],
 "Week13WebDevelopmentBasics/Day2GitAndGitHub/DailyChallenge/CommandLine": [
  "terminal",
  "Command line file operations"
 ],
 "Week13WebDevelopmentBasics/Day2GitAndGitHub/DailyChallenge/MediaQueries": [
  "window",
  "Responsive Avengers layout"
 ],
 "Week13WebDevelopmentBasics/Day2GitAndGitHub/Exercises/ShoppingWebsite": [
  "basket",
  "Shopping website"
 ],
 "Week13WebDevelopmentBasics/Day3CSSGridAndLayout/DailyChallenge/CSSPatternNinja": [
  "grid",
  "CSS pattern gallery"
 ],
 "Week13WebDevelopmentBasics/Day3CSSGridAndLayout/Exercises/MyCV": [
  "user",
  "Curriculum vitae"
 ],
 "Week13WebDevelopmentBasics/Day3CSSGridAndLayout/Exercises/ThreeLandingPages": [
  "window",
  "Three business landing pages"
 ],
 "Week13WebDevelopmentBasics/Day3CSSGridAndLayout/DailyChallenge/CSSPattern": [
  "grid",
  "CSS square pattern"
 ],
 "Week13WebDevelopmentBasics/Day3CSSGridAndLayout/Exercises/CSSLayout": [
  "window",
  "Responsive project layout"
 ],
 "Week13WebDevelopmentBasics/Day4Bootstrap/Exercises/RecreateLandingPage": [
  "todo",
  "Tempo habit tracker landing"
 ],
 "Week13WebDevelopmentBasics/Day4Bootstrap/Exercises/RecreateLandingPage2": [
  "music",
  "Neon Nights festival landing"
 ],
 "Week13WebDevelopmentBasics/Day4Bootstrap/DailyChallenge/WildAndWackyVegetables": [
  "leaf",
  "Vegetable information layout"
 ],
 "Week13WebDevelopmentBasics/Day4Bootstrap/Exercises/StartupLandingPage": [
  "window",
  "Creative studio landing"
 ],
 "Week13WebDevelopmentBasics/Day5CodingDay/Exercises/PortfolioProject": [
  "user",
  "Portfolio page"
 ],
 "Week13WebDevelopmentBasics/Day5CodingDay/DailyChallenge/CSSAnimation": [
  "animation",
  "CSS transitions"
 ],
 "Week13WebDevelopmentBasics/Day5CodingDay/Exercises/RobotAnimation": [
  "robot",
  "CSS robot animation"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPGold": [
  "list",
  "Array destructuring"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPGold2": [
  "sort",
  "Array filters and deduplication"
 ],
 "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/DailyChallenge/GoWildcats": [
  "game",
  "Wildcats team scores"
 ],
 "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/Exercises/ExercisesXP": [
  "cube",
  "Destructuring and classes"
 ],
 "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/DailyChallenge": [
  "video",
  "Video objects"
 ],
 "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXP": [
  "type",
  "TypeScript fundamentals"
 ],
 "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXPGold": [
  "type",
  "Typed parameters and tuples"
 ],
 "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXPNinja": [
  "shield",
  "Generics and safe parsing"
 ],
 "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/DailyChallenge/UnionTypeValidator": [
  "shield",
  "Union type validator"
 ],
 "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXP": [
  "tree",
  "TypeScript classes and interfaces"
 ],
 "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPGold": [
  "lock",
  "Abstract classes and access modifiers"
 ],
 "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPNinja": [
  "chain",
  "Generic repository and events"
 ],
 "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/DailyChallenge": [
  "book",
  "Library system"
 ],
 "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXP": [
  "type",
  "Advanced TypeScript practice"
 ],
 "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPGold": [
  "cube",
  "Intersection guards and generics"
 ],
 "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPNinja": [
  "tree",
  "Conditional and mapped types"
 ],
 "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/DailyChallenge": [
  "filter",
  "Union type guards"
 ],
 "Week5MiniProjectAndTypeScript/RemoteLearningTypeScript/Exercises/ExercisesXP": [
  "type",
  "TypeScript console practice"
 ],
 "Week5MiniProjectAndTypeScript/RemoteLearningTypeScript/Exercises/RecipeFinder": [
  "book",
  "Recipe finder"
 ],
 "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/ExercisesXP": [
  "code",
  "React JSX fundamentals"
 ],
 "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/ExercisesXPGold": [
  "grid",
  "React props and planet list"
 ],
 "Week7NodejsAndReact/Day4IntroductionToReact/DailyChallenge/ReactCarousel": [
  "image",
  "Destination photo carousel"
 ],
 "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/LandingPageUsingReact": [
  "music",
  "Neon Notes landing"
 ],
 "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXP": [
  "window",
  "React state and effects"
 ],
 "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPGold": [
  "count",
  "React counter and controlled form"
 ],
 "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPGold2": [
  "form",
  "Validated controlled fields"
 ],
 "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPNinja": [
  "clock",
  "Clock and custom validation"
 ],
 "Week7NodejsAndReact/Day5ReactComponentsAndState/DailyChallenge/VotingApp": [
  "vote",
  "Programming language voting"
 ],
 "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXP": [
  "shield",
  "Component lifecycle and errors"
 ],
 "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXPGold": [
  "tree",
  "Lift state to parent"
 ],
 "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXPNinja": [
  "clock",
  "Class-based compass clock"
 ],
 "Week8React/Day1MultipleComponentsAndEvents/DailyChallenge/FormContainer": [
  "plane",
  "Travel sign-up form"
 ],
 "Week8React/Day1MultipleComponentsAndEvents/Exercises/ErrorBoundary": [
  "shield",
  "React error boundary"
 ],
 "Week8React/Day2AdvancedReact/Exercises/ExercisesXP": [
  "route",
  "Routing, JSON and POST"
 ],
 "Week8React/Day2AdvancedReact/Exercises/ExercisesXPGold": [
  "animation",
  "Lifecycle and color hooks"
 ],
 "Week8React/Day2AdvancedReact/Exercises/ExercisesXPNinja": [
  "cloud",
  "Custom fetch hook"
 ],
 "Week8React/Day2AdvancedReact/DailyChallenge/DataAndServer": [
  "server",
  "React-Express greeting"
 ],
 "Week8React/Day2AdvancedReact/DailyChallenge/Form": [
  "form",
  "Country autocomplete form"
 ],
 "Week8React/Day2AdvancedReact/Exercises/UsersAndPosts": [
  "users",
  "Users and posts"
 ],
 "Week8React/Day3ReactAdvancedHooks/Exercises/ExercisesXP": [
  "function",
  "Context, refs and reducer"
 ],
 "Week8React/Day3ReactAdvancedHooks/Exercises/ExercisesXPGold": [
  "basket",
  "Shopping cart and storage hooks"
 ],
 "Week8React/Day3ReactAdvancedHooks/Exercises/ExercisesXPNinja": [
  "timer",
  "React memo and debounce"
 ],
 "Week8React/Day3ReactAdvancedHooks/DailyChallenge/EnhancedTaskManager": [
  "todo",
  "Enhanced task manager"
 ],
 "Week8React/Day3ReactAdvancedHooks/Exercises/HeroloAssignment": [
  "weather",
  "Herolo weather forecast"
 ],
 "Week8React/Day4MiniProject/DailyChallenge/Calculator": [
  "calculator",
  "React calculator"
 ],
 "Week8React/Day4MiniProject/Exercises/RandomQuoteGenerator": [
  "quote",
  "React random quotes"
 ],
 "Week8React/Day4MiniProject/Exercises/SnapShot": [
  "image",
  "Snapshot photo gallery"
 ],
 "Week9Redux/Day2ReduxOverviewAndConcepts/Exercises/ExercisesXP": [
  "count",
  "Redux counter and todos"
 ],
 "Week9Redux/Day2ReduxOverviewAndConcepts/Exercises/ExercisesXPGold": [
  "basket",
  "Shopping cart and coupons"
 ],
 "Week9Redux/Day2ReduxOverviewAndConcepts/Exercises/ExercisesXPNinja": [
  "notes",
  "Undoable sticky notes"
 ],
 "Week9Redux/Day2ReduxOverviewAndConcepts/DailyChallenge/PlannerApplication": [
  "calendar",
  "Redux day planner"
 ],
 "Week9Redux/Day3ReduxToolkitAppStructure/Exercises/ExercisesXP": [
  "todo",
  "Redux Toolkit counter and todos"
 ],
 "Week9Redux/Day3ReduxToolkitAppStructure/Exercises/ExercisesXPGold": [
  "book",
  "Book inventory genre filter"
 ],
 "Week9Redux/Day3ReduxToolkitAppStructure/Exercises/ExercisesXPNinja": [
  "users",
  "Normalized users and posts"
 ],
 "Week9Redux/Day3ReduxToolkitAppStructure/DailyChallenge/PlannerApplication": [
  "calendar",
  "Redux Toolkit day planner"
 ],
 "Week9Redux/Day4ReduxToolkitAsync/Exercises/ExercisesXP": [
  "cloud",
  "Async thunks for posts and users"
 ],
 "Week9Redux/Day4ReduxToolkitAsync/Exercises/ExercisesXPGold": [
  "users",
  "User directory with posts"
 ],
 "Week9Redux/Day4ReduxToolkitAsync/Exercises/ExercisesXPNinja": [
  "cloud",
  "RTK Query"
 ],
 "Week9Redux/Day4ReduxToolkitAsync/DailyChallenge/AgeTracker": [
  "clock",
  "Async age counter"
 ],
 "Week9Redux/Day5ReduxMiniProject/Exercises/ExercisesXP": [
  "money",
  "Shekel expense tracker"
 ],
 "Week9Redux/Day5ReduxMiniProject/Exercises/ExercisesXPGold": [
  "quiz",
  "Timed Redux quiz"
 ],
 "Week9Redux/Day5ReduxMiniProject/Exercises/ExercisesXPNinja": [
  "kanban",
  "Kanban task board"
 ],
 "Week9Redux/Day5ReduxMiniProject/DailyChallenge/ProductivityTracker": [
  "chart",
  "Category productivity tracker"
 ],
 "Week9Redux/RemoteLearningRedux/Exercises/EcommerceProductFilter": [
  "basket",
  "Shop product filtering"
 ],
 "Week9Redux/RemoteLearningRedux/Exercises/MovieCollectionOrganizer": [
  "video",
  "Movie collection"
 ],
 "Week9Redux/RemoteLearningRedux/Exercises/TodoListManager": [
  "todo",
  "TodoMVC task manager"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact/Exercises/ExercisesXP": [
  "type",
  "Typed React components"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact/Exercises/ExercisesXPGold": [
  "type",
  "Typed reducer and theme"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact/Exercises/ExercisesXPNinja": [
  "grid",
  "Generic sortable data table"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact/DailyChallenge/TypeScriptReactTodo": [
  "todo",
  "Typed React todo"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact/DailyChallenge/BookList": [
  "book",
  "Typed book list"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day2MiniProject/DailyChallenge/GenericData": [
  "cloud",
  "Generic Redux data fetcher"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day2MiniProject/Exercises/PersonalBook": [
  "book",
  "Personal reading list"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day2MiniProject/Exercises/RecipeBookApp": [
  "coffee",
  "Recipe book"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day4TypeScriptAuthenticationProject/Exercises/AdvancedFunctionalities": [
  "lock",
  "Advanced authentication"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day4TypeScriptAuthenticationProject/Exercises/CollaborativeStorytellingApp": [
  "book",
  "Collaborative storytelling"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/RemoteLearningAuthAndTypeScript/Exercises/AuthenticationProject": [
  "user",
  "Protected user profile"
 ],
 "Week12FinalProject/Day1CapstoneSubmission/CapstoneProject": [
  "rocket",
  "PERN capstone starter"
 ],
 "Week14MoreTopicsAndInterviews/Day1AWSAndJWT/Exercises/JWTWithPERN": [
  "lock",
  "JWT and PERN authentication"
 ],
 "Week14MoreTopicsAndInterviews/Day2DeployWithRender/Exercises/DeployReactAndNode": [
  "cloud",
  "React and Node deployment"
 ],
 "Week14MoreTopicsAndInterviews/Day3FullStackDeployment/Exercises/DeployFullStackApp": [
  "server",
  "Full-stack guestbook deployment"
 ],
 "Week14MoreTopicsAndInterviews/Day7MiniProjects/Exercises/MemeGenerator": [
  "meme",
  "Meme generator"
 ],
 "Week14MoreTopicsAndInterviews/Day7MiniProjects/Exercises/SearchBookApp": [
  "book",
  "Google Books search"
 ],
 "Week14MoreTopicsAndInterviews/Day7MiniProjects/Exercises/TicTacToe": [
  "tictactoe",
  "React tic-tac-toe"
 ],
 "Week14MoreTopicsAndInterviews/Day7MiniProjects/DailyChallenge/LoginAndRegister": [
  "lock",
  "Login and registration"
 ],
 "Week14MoreTopicsAndInterviews/Day7MiniProjects/Exercises/GoogleMap": [
  "map",
  "Map coordinates and marker"
 ],
 "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/BalinkBookstore": [
  "book",
  "Readroom bookstore"
 ],
 "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/TikalAssignment": [
  "planet",
  "Star Wars population"
 ],
 "Week6DatabasesAndNodejs/Day1IntroductionToDatabases/Exercises/ExercisesXP": [
  "basket",
  "Items and customers SQL"
 ],
 "Week6DatabasesAndNodejs/Day1IntroductionToDatabases/Exercises/ExercisesXPPlus": [
  "user",
  "Student table"
 ],
 "Week6DatabasesAndNodejs/Day1IntroductionToDatabases/Exercises/ExercisesXPGold": [
  "user",
  "Student query practice"
 ],
 "Week6DatabasesAndNodejs/Day1IntroductionToDatabases/DailyChallenge/Actors": [
  "video",
  "Film actors database"
 ],
 "Week6DatabasesAndNodejs/Day2DatabaseConcepts1/Exercises/ExercisesXP": [
  "table",
  "SQL items and customers"
 ],
 "Week6DatabasesAndNodejs/Day2DatabaseConcepts1/Exercises/ExercisesXPGold": [
  "music",
  "Music store SQL"
 ],
 "Week6DatabasesAndNodejs/Day2DatabaseConcepts1/Exercises/ExercisesXPNinja": [
  "video",
  "DVD rental queries"
 ],
 "Week6DatabasesAndNodejs/Day2DatabaseConcepts1/DailyChallenge/SQLPuzzle": [
  "puzzle",
  "SQL NULL puzzle"
 ],
 "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/Exercises/ExercisesXP": [
  "video",
  "Film language relations"
 ],
 "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/Exercises/ExercisesXPGold": [
  "video",
  "DVD rental totals"
 ],
 "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/Exercises/ExercisesXPNinja": [
  "tree",
  "Multi-table film queries"
 ],
 "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders": [
  "basket",
  "Items and orders"
 ],
 "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/TablesRelationships": [
  "tree",
  "One-to-one table relations"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXPGold": [
  "package",
  "Node packages and text"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXPNinja": [
  "terminal",
  "Node streams and files"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/MoreNodejsChallenges": [
  "calendar",
  "Calendar date calculations"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/DailyChallenge/NodejsAppAndNPM/task-1": [
  "function",
  "Node greeting module"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-1-commonjs-products": [
  "basket",
  "CommonJS product search"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/DailyChallenge/NodejsAppAndNPM/task-2": [
  "palette",
  "Chalk colored message"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-2-esm-average-age": [
  "users",
  "ESM average age"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/DailyChallenge/NodejsAppAndNPM/task-3": [
  "file",
  "Read text file"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-3-file-manager-commonjs": [
  "folder",
  "CommonJS file manager"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-4-esm-todo/todoApp": [
  "todo",
  "Node todo application"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-5-math-app/math-app": [
  "calculator",
  "Math module"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-6-npm-beginner-chalk/npm-beginner": [
  "palette",
  "Terminal colors"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-7-file-explorer/file-explorer": [
  "folder",
  "File copy and listing"
 ],
 "Week6DatabasesAndNodejs/Day4NodejsIntroduction/DailyChallenge/NodejsAppAndNPM": [
  "package",
  "Node modules and NPM"
 ],
 "Week6DatabasesAndNodejs/Day5NodejsWebServer/Exercises/ExercisesXP": [
  "book",
  "Blog and book APIs"
 ],
 "Week6DatabasesAndNodejs/Day5NodejsWebServer/Exercises/ExercisesXPGold": [
  "server",
  "Express server challenges"
 ],
 "Week6DatabasesAndNodejs/Day5NodejsWebServer/DailyChallenge/EmojiGuessingGame": [
  "game",
  "Emoji guessing game"
 ],
 "Week7NodejsAndReact/Day1RoutesControllersAndMiddleware/Exercises/ExercisesXP": [
  "route",
  "Express route and books API"
 ],
 "Week7NodejsAndReact/Day1RoutesControllersAndMiddleware/Exercises/ExercisesXPGold": [
  "shield",
  "Middleware and post guard"
 ],
 "Week7NodejsAndReact/Day1RoutesControllersAndMiddleware/Exercises/ExercisesXPNinja": [
  "user",
  "Emoji greeting form"
 ],
 "Week7NodejsAndReact/Day1RoutesControllersAndMiddleware/DailyChallenge/TriviaQuizGame": [
  "quiz",
  "Trivia quiz"
 ],
 "Week7NodejsAndReact/Day2SQLQueryBuilder/Exercises/ExercisesXP": [
  "book",
  "SQL-backed blog and books"
 ],
 "Week7NodejsAndReact/Day2SQLQueryBuilder/Exercises/ExercisesXPGold": [
  "basket",
  "Knex store queries"
 ],
 "Week7NodejsAndReact/Day2SQLQueryBuilder/Exercises/ExercisesXPNinja": [
  "table",
  "Knex migrations and seed"
 ],
 "Week7NodejsAndReact/Day2SQLQueryBuilder/DailyChallenge/RegistrationAndLogin": [
  "lock",
  "Registration and login"
 ],
 "Week7NodejsAndReact/Day3MiniProject/DailyChallenge/TaskAPI2": [
  "users",
  "User management API"
 ],
 "Week7NodejsAndReact/Day3MiniProject/Exercises/MultiplayerStrategy": [
  "game",
  "Territory multiplayer strategy"
 ],
 "Week7NodejsAndReact/Day3MiniProject/Exercises/NotesApp": [
  "notes",
  "Local terminal notes"
 ],
 "Week7NodejsAndReact/Day3MiniProject/Exercises/RealTimeChatApp": [
  "chat",
  "Real-time chat"
 ],
 "Week7NodejsAndReact/Day3MiniProject/Exercises/TaskManagementAPI": [
  "todo",
  "Persistent task API"
 ],
 "Week7NodejsAndReact/RemoteLearningNodejs/Exercises/RSSFactsFeed": [
  "rss",
  "RSS facts feed"
 ],
 "Week10AdvancedTypeScriptAndAuthentication/Day3Authentication/Exercises/ExercisesXP": [
  "lock",
  "Persistent JWT authentication"
 ],
 "Week11FinalProject/Day1FinalProjectScope/ProjectScope": [
  "book",
  "Ivrit Sheli scope"
 ],
 "Week12FinalProject/Day5DemoDay/DemoDayPresentation": [
  "microphone",
  "Demo Day presentation"
 ],
 "Week14MoreTopicsAndInterviews/Day1AWSAndJWT/Exercises/S3UploadsWithExpress": [
  "upload",
  "S3 file uploads"
 ],
 "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/FSSalesDashboard": [
  "chart",
  "Sales dashboard"
 ]
});
const colors = ['#61d5ff','#85aaff','#7de5be','#ffd483','#ff9d98','#c3afff'];
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Distinct lesson subjects and tier marks are curated, not synthesized from filenames.
const weekNames = ['','Python','Object-oriented Python','JavaScript and DOM','Asynchronous JavaScript','TypeScript','Databases and Node.js','Node.js and React','React','Redux','TypeScript and authentication','Final project','Capstone and Demo Day','Web foundations','Deployment and interviews'];
const tierName = folder => /Ninja/.test(folder) ? 'Ninja' : /Gold/.test(folder) ? 'Gold' : /Plus/.test(folder) ? 'Plus' : /ExercisesXP/.test(folder) ? 'XP' : folder.includes('/DailyChallenge') ? 'Daily challenge' : folder.includes('MiniProject') ? 'Project' : folder.includes('Remote') ? 'Remote exercise' : 'Exercise';
const marks = {
  'Ninja':'M33 35l2-4 2 4 2-4 2 4',
  'Gold':'M33 37l4-4 4 4-4 3z',
  'Plus':'M37 33v7m-3.5-3.5h7',
  'XP':'M34 38h6m-5-4h4',
  'Daily challenge':'M37 30l1.4 4 4.1 1-3.6 2.3.4 4.1-3.3-2.3-3.3 2.3.4-4.1-3.6-2.3 4.1-1z',
  'Project':'M33 39l4-7 4 7z',
  'Remote exercise':'M33 38a4 4 0 018 0m-6 0a2 2 0 014 0',
  'Exercise':'M34 34h5v5h-5z'
};
window.demoIcon = function demoIcon(folder) {
  if (typeof folder !== 'string' || !Object.hasOwn(topics,folder)) return '';
  const [glyph, subject] = topics[folder], parts=folder.split('/');
  const week=Number(/^Week(\d+)/.exec(parts[0])?.[1] || 1);
  const day=Number(/^Day(\d+)/.exec(parts[1])?.[1] || 0);
  const level=tierName(folder);
  const color=colors[(week+day+(level==='Ninja'?2:level==='Gold'?1:0))%colors.length];
  const badge = level==='Gold'||level==='Daily challenge'?'#ffd483':level==='Ninja'?'#c3afff':level==='Project'?'#7de5be':color;
  const title=escape(subject+' · '+weekNames[week]+(day?' · Day '+day:' · Remote study')+' · '+level);
  const mark=marks[level];
  // Subject glyph remains large at 40–44 CSS pixels; tier badge is separate.
  return '<svg xmlns="http://www.w3.org/2000/svg" class="demo-icon" width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="'+title+'" focusable="false"><title>'+title+'</title>'
    +'<rect x="1.5" y="1.5" width="41" height="41" rx="11" fill="#0b192c" stroke="'+color+'" stroke-opacity=".60"/>'
    +'<rect x="4" y="4" width="36" height="36" rx="8" fill="'+color+'" fill-opacity=".07"/>'
    +'<path d="M5 15V9a4 4 0 014-4h9M6 34v1a4 4 0 004 4h13" fill="none" stroke="'+color+'" stroke-opacity=".24"/>'
    +'<g transform="translate(4 3)" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[glyph]+'"/></g>'
    +'<circle cx="36.8" cy="36.8" r="6.4" fill="#0a1626" stroke="'+badge+'" stroke-opacity=".74"/>'
    +'<path d="'+mark+'" fill="none" stroke="'+badge+'" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>'
    +'</svg>';
};
})();
