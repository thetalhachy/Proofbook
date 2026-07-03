import { Challenge } from "@/types";

export const challenges: Challenge[] = [
  {
    id: "math-001",
    title: "The Missing Number",
    description: "Find the pattern and discover the missing number in the sequence.",
    category: "mathematics",
    difficulty: "beginner",
    estimatedTime: 10,
    requiredKnowledge: ["Basic arithmetic", "Pattern recognition"],
    problemStatement:
      "Consider the sequence: 2, 6, 12, 20, 30, ?\n\nWhat is the next number in this sequence?\n\nHint: Look at the differences between consecutive terms.",
  },
  {
    id: "math-002",
    title: "The Bridge Crossing Problem",
    description: "Four people need to cross a bridge at night. Find the minimum time.",
    category: "mathematics",
    difficulty: "intermediate",
    estimatedTime: 20,
    requiredKnowledge: ["Logical reasoning", "Optimization thinking"],
    problemStatement:
      "Four people need to cross a rickety bridge at night. They have one torch that must be used when crossing.\n\nPerson A can cross in 1 minute.\nPerson B can cross in 2 minutes.\nPerson C can cross in 5 minutes.\nPerson D can cross in 8 minutes.\n\nThe bridge can hold at most two people at a time. When two cross together, they move at the slower person's pace.\n\nWhat is the minimum total time required for all four to cross?",
  },
  {
    id: "phys-001",
    title: "The Ball Drop",
    description: "Calculate the velocity of a ball dropped from a height.",
    category: "physics",
    difficulty: "beginner",
    estimatedTime: 10,
    requiredKnowledge: ["Gravitational acceleration (g = 9.8 m/s²)", "Basic kinematics"],
    problemStatement:
      "A ball is dropped from rest from a height of 45 meters.\n\nAssuming no air resistance and g = 9.8 m/s²:\n\n1. How long does it take to hit the ground?\n2. What is its velocity just before impact?",
  },
  {
    id: "phys-002",
    title: "The Pendulum Puzzle",
    description: "Determine how changing the length of a pendulum affects its period.",
    category: "physics",
    difficulty: "intermediate",
    estimatedTime: 15,
    requiredKnowledge: ["Pendulum equation T = 2π√(L/g)", "Proportional reasoning"],
    problemStatement:
      "A pendulum of length 1 meter has a period of approximately 2 seconds.\n\nIf you triple the length of the pendulum to 3 meters:\n\n1. Will the period increase or decrease?\n2. By what factor will it change?\n3. What will the new period be?",
  },
  {
    id: "prog-001",
    title: "FizzBuzz",
    description: "Write a function that prints numbers with Fizz/Buzz rules.",
    category: "programming",
    difficulty: "beginner",
    estimatedTime: 10,
    requiredKnowledge: ["Basic programming (loops, conditionals)"],
    problemStatement:
      "Write a function that prints numbers from 1 to n.\n\nFor multiples of 3, print 'Fizz' instead of the number.\nFor multiples of 5, print 'Buzz' instead.\nFor numbers that are multiples of both 3 and 5, print 'FizzBuzz'.\n\nWrite your solution in the scratchpad below.",
  },
  {
    id: "prog-002",
    title: "Palindrome Checker",
    description: "Determine if a string reads the same forwards and backwards.",
    category: "programming",
    difficulty: "intermediate",
    estimatedTime: 15,
    requiredKnowledge: ["String manipulation", "Looping or recursion"],
    problemStatement:
      "Write a function that determines if a given string is a palindrome.\n\nA palindrome is a word, phrase, or sequence that reads the same forwards and backwards (ignoring spaces, punctuation, and case).\n\nExamples:\n- 'racecar' → true\n- 'A man a plan a canal panama' → true\n- 'hello' → false\n\nDescribe your approach in the scratchpad.",
  },
  {
    id: "eng-001",
    title: "Lever Mechanics",
    description: "Calculate the force needed to lift a weight using a lever.",
    category: "engineering",
    difficulty: "beginner",
    estimatedTime: 10,
    requiredKnowledge: ["Lever equation: F₁ × d₁ = F₂ × d₂"],
    problemStatement:
      "You have a lever with a fulcrum. A 50 kg weight sits 2 meters from the fulcrum on one side.\n\nHow much force (in Newtons) must you apply on the other side, 4 meters from the fulcrum, to lift the weight?\n\nAssume g = 9.8 m/s².\n\nRecall: Torque = Force × Distance from fulcrum. For balance: F₁ × d₁ = F₂ × d₂",
  },
  {
    id: "bio-001",
    title: "The Enzyme Reaction",
    description: "Predict how temperature affects an enzyme-catalyzed reaction.",
    category: "biology",
    difficulty: "beginner",
    estimatedTime: 10,
    requiredKnowledge: ["Basic enzyme kinetics", "Effect of temperature on reactions"],
    problemStatement:
      "An enzyme-catalyzed reaction proceeds optimally at 37°C.\n\nIf you increase the temperature to 60°C:\n1. What happens to the reaction rate initially?\n2. What happens over time?\n3. Why?\n\nExplain your reasoning step by step.",
  },
  {
    id: "math-003",
    title: "The Monty Hall Problem",
    description: "Analyze the famous probability puzzle and decide whether to switch.",
    category: "mathematics",
    difficulty: "advanced",
    estimatedTime: 25,
    requiredKnowledge: ["Basic probability", "Conditional probability"],
    problemStatement:
      "You're on a game show. There are three doors. Behind one door is a car; behind the other two, goats.\n\nYou pick a door (say, Door 1). The host, who knows what's behind the doors, opens another door (say, Door 3) which has a goat.\n\nHe then asks: 'Do you want to switch to Door 2?'\n\nIs it to your advantage to switch? Why or why not?\n\nProve your answer with probability reasoning.",
  },
];
