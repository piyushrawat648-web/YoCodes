const problems = [];

const templates = {
  javascript:
    "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// Parse input and print the required output.",
  python:
    "import sys\n\ndata = sys.stdin.read().strip().split()\n# Parse input and print the required output.",
  java:
    "import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        // Read input and print the required output.\n    }\n}",
  cpp:
    "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Read input and print the required output.\n    return 0;\n}",
  c: "#include <stdio.h>\n\nint main(void) {\n    // Read input and print the required output.\n    return 0;\n}",
};

function addProblem({
  slug,
  title,
  difficulty,
  tags,
  statement,
  inputFormat,
  outputFormat,
  cases,
  constraints = ["Use standard input and output.", "Print only the requested result."],
}) {
  const testCases = cases.map(([input, output], index) => ({
    input,
    output: String(output),
    hidden: index > 1,
  }));
  problems.push({
    title,
    slug,
    difficulty,
    tags,
    description: `${statement}\n\nInput format: ${inputFormat}\nOutput format: ${outputFormat}`,
    examples: testCases.slice(0, 2).map(({ input, output }) => ({ input, output })),
    constraints,
    starterCode: templates,
    testCases,
    active: true,
  });
}

function addArrayProblem({ slug, title, statement, solve, arrays, tags = ["Array"] }) {
  addProblem({
    slug,
    title,
    difficulty: "Easy",
    tags,
    statement,
    inputFormat: "An integer n followed by n space-separated integers.",
    outputFormat: "Print the result on one line.",
    cases: arrays.map((values) => [
      `${values.length}\n${values.join(" ")}`,
      solve(values),
    ]),
  });
}

function addNumberProblem({ slug, title, statement, solve, values, tags = ["Math"] }) {
  addProblem({
    slug,
    title,
    difficulty: "Easy",
    tags,
    statement,
    inputFormat: "One integer n.",
    outputFormat: "Print the result.",
    cases: values.map((value) => [String(value), solve(value)]),
  });
}

addArrayProblem({
  slug: "array-total",
  title: "Array Total",
  statement: "Calculate the sum of every value in the sequence.",
  solve: (a) => a.reduce((sum, value) => sum + value, 0),
  arrays: [[1, 2, 3, 4], [-5, 2, 8], [7], [-4, -2, -1]],
});
addArrayProblem({
  slug: "highest-value",
  title: "Highest Value",
  statement: "Find the largest value in a non-empty sequence.",
  solve: (a) => Math.max(...a),
  arrays: [[3, 9, 2, 7], [-8, -3, -11], [5], [4, 4, 1]],
});
addArrayProblem({
  slug: "lowest-value",
  title: "Lowest Value",
  statement: "Find the smallest value in a non-empty sequence.",
  solve: (a) => Math.min(...a),
  arrays: [[3, 9, 2, 7], [-8, -3, -11], [5], [4, 4, 1]],
});
addArrayProblem({
  slug: "even-value-count",
  title: "Even Value Count",
  statement: "Count how many values are divisible by two.",
  solve: (a) => a.filter((value) => value % 2 === 0).length,
  arrays: [[1, 2, 3, 4, 8], [7, 9, 11], [0], [-4, -3, -2]],
});
addArrayProblem({
  slug: "odd-value-count",
  title: "Odd Value Count",
  statement: "Count how many values are not divisible by two.",
  solve: (a) => a.filter((value) => Math.abs(value % 2) === 1).length,
  arrays: [[1, 2, 3, 4, 8], [7, 9, 11], [0], [-4, -3, -2]],
});
addArrayProblem({
  slug: "positive-value-count",
  title: "Positive Value Count",
  statement: "Count values strictly greater than zero.",
  solve: (a) => a.filter((value) => value > 0).length,
  arrays: [[-2, 0, 4, 7, -1], [0, 0], [5], [-8, -3]],
});
addArrayProblem({
  slug: "negative-value-count",
  title: "Negative Value Count",
  statement: "Count values strictly less than zero.",
  solve: (a) => a.filter((value) => value < 0).length,
  arrays: [[-2, 0, 4, 7, -1], [0, 0], [5], [-8, -3]],
});
addArrayProblem({
  slug: "first-even-value",
  title: "First Even Value",
  statement: "Print the first even value, or -1 if the sequence has none.",
  solve: (a) => a.find((value) => value % 2 === 0) ?? -1,
  arrays: [[1, 3, 8, 7], [5, 9, 11], [4, 6, 8], [-3, -2, 1]],
});
addArrayProblem({
  slug: "reverse-sequence",
  title: "Reverse Sequence",
  statement: "Print the values in reverse order, separated by spaces.",
  solve: (a) => [...a].reverse().join(" "),
  arrays: [[1, 2, 3, 4], [9], [-2, 0, 5]],
});
addArrayProblem({
  slug: "nondecreasing-sequence",
  title: "Nondecreasing Sequence",
  statement: "Check whether every value is at least the value before it.",
  solve: (a) => (a.every((value, i) => i === 0 || a[i - 1] <= value) ? "YES" : "NO"),
  arrays: [[1, 2, 2, 5], [4, 3, 8], [7], [-3, -2, -1]],
});
addProblem({
  slug: "target-frequency",
  title: "Target Frequency",
  difficulty: "Easy",
  tags: ["Array", "Counting"],
  statement: "Count the occurrences of target x in the sequence.",
  inputFormat: "n, then n integers, then target x.",
  outputFormat: "Print the number of occurrences.",
  cases: [
    ["5\n1 2 2 3 2\n2", "3"],
    ["4\n7 8 9 10\n1", "0"],
    ["1\n-4\n-4", "1"],
  ],
});
addProblem({
  slug: "first-target-position",
  title: "First Target Position",
  difficulty: "Easy",
  tags: ["Array", "Search"],
  statement: "Print the zero-based index of the first target x, or -1 if it is absent.",
  inputFormat: "n, then n integers, then target x.",
  outputFormat: "Print one integer.",
  cases: [
    ["5\n4 2 7 2 9\n2", "1"],
    ["3\n8 5 1\n6", "-1"],
    ["1\n0\n0", "0"],
  ],
});
addProblem({
  slug: "sorted-unique-values",
  title: "Sorted Unique Values",
  difficulty: "Easy",
  tags: ["Array", "Two Pointers"],
  statement: "The input sequence is sorted. Print each distinct value once, in order.",
  inputFormat: "An integer n followed by n sorted integers.",
  outputFormat: "Print the distinct values separated by spaces.",
  cases: [
    ["7\n1 1 2 2 2 5 8", "1 2 5 8"],
    ["4\n-3 -3 0 0", "-3 0"],
    ["1\n6", "6"],
  ],
});
addProblem({
  slug: "second-distinct-maximum",
  title: "Second Distinct Maximum",
  difficulty: "Easy",
  tags: ["Array"],
  statement: "Print the second-largest distinct value. Print -1 when it does not exist.",
  inputFormat: "An integer n followed by n integers.",
  outputFormat: "Print one integer.",
  cases: [
    ["5\n4 9 2 9 7", "7"],
    ["4\n3 3 3 3", "-1"],
    ["2\n-8 -2", "-8"],
  ],
});
addArrayProblem({
  slug: "prefix-running-totals",
  title: "Prefix Running Totals",
  statement: "For each position, print the sum of all values from the beginning through that position.",
  solve: (a) => {
    let sum = 0;
    return a.map((value) => (sum += value)).join(" ");
  },
  arrays: [[2, 1, 3, 4], [-2, 5, -1], [6], [0, 0, 1]],
  tags: ["Array", "Prefix Sum"],
});
addArrayProblem({
  slug: "neighbor-differences",
  title: "Neighbor Differences",
  statement: "Print each value minus its immediate predecessor. A one-value sequence produces an empty line.",
  solve: (a) => a.slice(1).map((value, i) => value - a[i]).join(" "),
  arrays: [[3, 8, 6, 10], [5], [-2, -7, 1]],
});
addProblem({
  slug: "inclusive-range-total",
  title: "Inclusive Range Total",
  difficulty: "Easy",
  tags: ["Array", "Prefix Sum"],
  statement: "Given a zero-based inclusive range [left, right], calculate its sum.",
  inputFormat: "n, n integers, then left and right.",
  outputFormat: "Print the range sum.",
  cases: [
    ["5\n2 4 6 8 10\n1 3", "18"],
    ["4\n-3 5 1 7\n0 3", "10"],
    ["1\n9\n0 0", "9"],
  ],
});
addArrayProblem({
  slug: "weighted-position-total",
  title: "Weighted Position Total",
  statement: "Calculate the sum of (zero-based index multiplied by the value) for every position.",
  solve: (a) => a.reduce((sum, value, i) => sum + i * value, 0),
  arrays: [[2, 3, 4], [5, -1, 2, 7], [9], [0, 8]],
});
addArrayProblem({
  slug: "largest-neighbor-gap",
  title: "Largest Neighbor Gap",
  statement: "Find the largest absolute difference between neighboring values; print zero for one value.",
  solve: (a) => Math.max(0, ...a.slice(1).map((value, i) => Math.abs(value - a[i]))),
  arrays: [[2, 9, 4, 12], [5], [-8, -3, 1], [4, 4, 4]],
});
addProblem({
  slug: "left-circular-shift",
  title: "Left Circular Shift",
  difficulty: "Easy",
  tags: ["Array"],
  statement: "Rotate the sequence left by k positions. k may be larger than n.",
  inputFormat: "n, n integers, then non-negative integer k.",
  outputFormat: "Print the rotated sequence separated by spaces.",
  cases: [
    ["5\n1 2 3 4 5\n2", "3 4 5 1 2"],
    ["4\n8 6 4 2\n6", "4 2 8 6"],
    ["1\n9\n12", "9"],
  ],
});
addProblem({
  slug: "greatest-common-divisor-pair",
  title: "Greatest Common Divisor Pair",
  difficulty: "Easy",
  tags: ["Math", "Euclidean Algorithm"],
  statement: "Find the greatest common divisor of two integers, including when either is negative.",
  inputFormat: "Two integers a and b.",
  outputFormat: "Print a non-negative greatest common divisor.",
  cases: [["48 18", "6"], ["-21 14", "7"], ["0 9", "9"]],
});
addProblem({
  slug: "least-common-multiple-pair",
  title: "Least Common Multiple Pair",
  difficulty: "Easy",
  tags: ["Math"],
  statement: "Find the non-negative least common multiple of two integers. The answer is zero if either input is zero.",
  inputFormat: "Two integers a and b.",
  outputFormat: "Print the least common multiple.",
  cases: [["6 8", "24"], ["-7 5", "35"], ["0 12", "0"]],
});
addProblem({
  slug: "prime-or-composite",
  title: "Prime or Composite",
  difficulty: "Easy",
  tags: ["Math", "Number Theory"],
  statement: "Determine whether n is prime. Values less than two are not prime.",
  inputFormat: "One integer n.",
  outputFormat: "Print YES if n is prime; otherwise print NO.",
  cases: [["17", "YES"], ["1", "NO"], ["49", "NO"]],
});
addNumberProblem({
  slug: "prime-count-prefix",
  title: "Prime Count Prefix",
  statement: "Count the prime numbers in the inclusive range from 2 through n.",
  solve: (n) => {
    let count = 0;
    for (let value = 2; value <= n; value++) {
      let prime = true;
      for (let divisor = 2; divisor * divisor <= value; divisor++) {
        if (value % divisor === 0) prime = false;
      }
      if (prime) count++;
    }
    return count;
  },
  values: [10, 1, 20],
});
addNumberProblem({
  slug: "digit-total",
  title: "Digit Total",
  statement: "Print the sum of the decimal digits of the absolute value of n.",
  solve: (n) => Math.abs(n).toString().split("").reduce((sum, digit) => sum + Number(digit), 0),
  values: [5082, -91, 0],
});
addNumberProblem({
  slug: "reverse-digits",
  title: "Reverse Digits",
  statement: "Reverse the decimal digits of n while preserving its sign. Leading zeroes in the reversed result disappear.",
  solve: (n) => Math.sign(n) * Number(Math.abs(n).toString().split("").reverse().join("")),
  values: [1204, -570, 0],
});
addNumberProblem({
  slug: "digital-root",
  title: "Digital Root",
  statement: "Repeatedly add the decimal digits of a non-negative n until one digit remains.",
  solve: (n) => (n === 0 ? 0 : 1 + ((n - 1) % 9)),
  values: [9875, 0, 100000],
});
addNumberProblem({
  slug: "numeric-palindrome",
  title: "Numeric Palindrome",
  statement: "Check whether the decimal representation of a non-negative integer reads the same in both directions.",
  solve: (n) => (String(n) === String(n).split("").reverse().join("") ? "YES" : "NO"),
  values: [12321, 120, 7],
});
addNumberProblem({
  slug: "fibonacci-position",
  title: "Fibonacci Position",
  statement: "Print F(n), where F(0)=0, F(1)=1, and each later term is the sum of the previous two.",
  solve: (n) => {
    let a = 0;
    let b = 1;
    while (n-- > 0) [a, b] = [b, a + b];
    return a;
  },
  values: [8, 0, 12],
});
addNumberProblem({
  slug: "small-factorial",
  title: "Small Factorial",
  statement: "Calculate n factorial for 0 <= n <= 12.",
  solve: (n) => {
    let result = 1;
    for (let value = 2; value <= n; value++) result *= value;
    return result;
  },
  values: [5, 0, 10],
});
addProblem({
  slug: "modular-power",
  title: "Modular Power",
  difficulty: "Easy",
  tags: ["Math", "Binary Exponentiation"],
  statement: "Calculate a raised to non-negative exponent b modulo positive m.",
  inputFormat: "Three integers a, b, and m.",
  outputFormat: "Print the result in the range [0, m-1].",
  cases: [["3 5 7", "5"], ["2 0 9", "1"], ["-2 3 5", "2"]],
});
addNumberProblem({
  slug: "integer-square-root",
  title: "Integer Square Root",
  statement: "Print the largest integer r such that r*r is no greater than n.",
  solve: (n) => Math.floor(Math.sqrt(n)),
  values: [27, 0, 100],
});
addNumberProblem({
  slug: "three-five-multiples",
  title: "Three-Five Multiples",
  statement: "Sum positive integers below n that are divisible by 3 or 5.",
  solve: (n) => {
    let sum = 0;
    for (let value = 1; value < n; value++) {
      if (value % 3 === 0 || value % 5 === 0) sum += value;
    }
    return sum;
  },
  values: [10, 3, 20],
});
addProblem({
  slug: "common-divisor-of-list",
  title: "Common Divisor of a List",
  difficulty: "Easy",
  tags: ["Math", "Euclidean Algorithm"],
  statement: "Find the greatest common divisor shared by all values in the list.",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print a non-negative integer.",
  cases: [["4\n24 36 60 12", "12"], ["3\n7 14 21", "7"], ["1\n0", "0"]],
});
addProblem({
  slug: "reverse-word",
  title: "Reverse Word",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Reverse the characters in a single non-empty token.",
  inputFormat: "One token containing no spaces.",
  outputFormat: "Print the reversed token.",
  cases: [["planet", "tenalp"], ["a", "a"], ["CodeBlock", "kcolBedoC"]],
});
addProblem({
  slug: "word-symmetry",
  title: "Word Symmetry",
  difficulty: "Easy",
  tags: ["String", "Two Pointers"],
  statement: "Check whether a token is a palindrome, comparing characters exactly.",
  inputFormat: "One token containing no spaces.",
  outputFormat: "Print YES or NO.",
  cases: [["level", "YES"], ["Level", "NO"], ["racecar", "YES"]],
});
addProblem({
  slug: "vowel-total",
  title: "Vowel Total",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Count English vowels (a, e, i, o, u) in a token, ignoring letter case.",
  inputFormat: "One token containing English letters.",
  outputFormat: "Print the vowel count.",
  cases: [["CodeBlock", "3"], ["rhythm", "0"], ["EDUCATION", "5"]],
});
addProblem({
  slug: "consonant-total",
  title: "Consonant Total",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Count English consonants in a token, ignoring letter case.",
  inputFormat: "One token containing English letters.",
  outputFormat: "Print the consonant count.",
  cases: [["CodeBlock", "6"], ["rhythm", "6"], ["AEIOU", "0"]],
});
addProblem({
  slug: "first-unique-character",
  title: "First Unique Character",
  difficulty: "Easy",
  tags: ["String", "Counting"],
  statement: "Print the first character that occurs exactly once, or a dash if every character repeats.",
  inputFormat: "One token containing lowercase English letters.",
  outputFormat: "Print one character or '-'.",
  cases: [["swiss", "w"], ["aabb", "-"], ["z", "z"]],
});
addProblem({
  slug: "letter-bag-match",
  title: "Letter Bag Match",
  difficulty: "Easy",
  tags: ["String", "Sorting"],
  statement: "Determine whether two lowercase tokens contain the same letters with the same frequencies.",
  inputFormat: "Two lowercase tokens.",
  outputFormat: "Print YES or NO.",
  cases: [["listen silent", "YES"], ["stone tonesx", "NO"], ["a a", "YES"]],
});
addProblem({
  slug: "space-word-count",
  title: "Space Word Count",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Count non-empty words in a line. Words are separated by one or more spaces.",
  inputFormat: "One line of text.",
  outputFormat: "Print the number of words.",
  cases: [["two bright stars", "3"], ["  many   spaces here ", "3"], ["single", "1"]],
});
addProblem({
  slug: "longest-character-run",
  title: "Longest Character Run",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Find the length of the longest consecutive run of one repeated character.",
  inputFormat: "One non-empty token.",
  outputFormat: "Print the maximum run length.",
  cases: [["aaabbccccd", "4"], ["xyz", "1"], ["zzzz", "4"]],
});
addProblem({
  slug: "collapse-neighbor-repeats",
  title: "Collapse Neighbor Repeats",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Replace each consecutive run of equal characters with one copy.",
  inputFormat: "One token.",
  outputFormat: "Print the collapsed token.",
  cases: [["aaabbccdaa", "abcda"], ["bookkeeper", "bokeper"], ["x", "x"]],
});
addProblem({
  slug: "bracket-balance-check",
  title: "Bracket Balance Check",
  difficulty: "Easy",
  tags: ["Stack", "String"],
  statement: "Check whether a string containing only '(' and ')' is balanced and properly nested.",
  inputFormat: "One token of parentheses.",
  outputFormat: "Print YES or NO.",
  cases: [["(()())", "YES"], ["())(", "NO"], ["(((", "NO"]],
});
addProblem({
  slug: "toggle-letter-case",
  title: "Toggle Letter Case",
  difficulty: "Easy",
  tags: ["String"],
  statement: "Change every lowercase English letter to uppercase and every uppercase letter to lowercase.",
  inputFormat: "One token of English letters.",
  outputFormat: "Print the changed token.",
  cases: [["CodeBlock", "cODEbLOCK"], ["ABC", "abc"], ["mixEd", "MIXeD"]],
});

function matrixCases(matrices, solve) {
  return matrices.map(({ rows, cols, values }) => [
    `${rows} ${cols}\n${values.map((row) => row.join(" ")).join("\n")}`,
    solve(values),
  ]);
}

const matrices = [
  { rows: 2, cols: 3, values: [[1, 2, 3], [4, 5, 6]] },
  { rows: 3, cols: 2, values: [[-1, 4], [2, 0], [8, 3]] },
  { rows: 1, cols: 1, values: [[7]] },
];
addProblem({
  slug: "matrix-row-totals",
  title: "Matrix Row Totals",
  difficulty: "Easy",
  tags: ["Matrix"],
  statement: "Calculate the sum of each matrix row.",
  inputFormat: "Row count r, column count c, then r rows of c integers.",
  outputFormat: "Print one row sum per line.",
  cases: matrixCases(matrices, (m) => m.map((row) => row.reduce((a, b) => a + b, 0)).join("\n")),
});
addProblem({
  slug: "matrix-column-totals",
  title: "Matrix Column Totals",
  difficulty: "Easy",
  tags: ["Matrix"],
  statement: "Calculate the sum of each matrix column.",
  inputFormat: "Row count r, column count c, then r rows of c integers.",
  outputFormat: "Print c sums separated by spaces.",
  cases: matrixCases(matrices, (m) => m[0].map((_, c) => m.reduce((sum, row) => sum + row[c], 0)).join(" ")),
});
const squareMatrices = [
  { rows: 2, cols: 2, values: [[1, 2], [3, 4]] },
  { rows: 3, cols: 3, values: [[2, 0, 1], [4, 5, 6], [7, 8, 9]] },
  { rows: 1, cols: 1, values: [[-5]] },
];
addProblem({
  slug: "square-matrix-trace",
  title: "Square Matrix Trace",
  difficulty: "Easy",
  tags: ["Matrix"],
  statement: "Find the sum of the main diagonal of a square matrix.",
  inputFormat: "Dimension n followed by an n by n matrix.",
  outputFormat: "Print the diagonal sum.",
  cases: matrixCases(squareMatrices, (m) => m.reduce((sum, row, i) => sum + row[i], 0)),
});
addProblem({
  slug: "matrix-transpose-print",
  title: "Matrix Transpose Print",
  difficulty: "Easy",
  tags: ["Matrix"],
  statement: "Print the transpose of the given matrix.",
  inputFormat: "Row count r, column count c, then r rows of c integers.",
  outputFormat: "Print c rows, each containing r space-separated integers.",
  cases: matrixCases(matrices, (m) => m[0].map((_, c) => m.map((row) => row[c]).join(" ")).join("\n")),
});
addProblem({
  slug: "matrix-border-total",
  title: "Matrix Border Total",
  difficulty: "Easy",
  tags: ["Matrix"],
  statement: "Sum each cell that lies on the outer border of the matrix exactly once.",
  inputFormat: "Row count r, column count c, then r rows of c integers.",
  outputFormat: "Print the border sum.",
  cases: matrixCases(matrices, (m) => m.reduce((sum, row, r) => sum + row.reduce((s, value, c) => s + (r === 0 || c === 0 || r === m.length - 1 || c === row.length - 1 ? value : 0), 0), 0)),
});

// Medium challenges
const medium = (problem) => addProblem({ ...problem, difficulty: "Medium" });
medium({
  slug: "target-pair-indices",
  title: "Target Pair Indices",
  tags: ["Array", "Hash Map"],
  statement: "Find the unique pair of distinct indices whose values sum to target. Print the smaller index first; print -1 if no pair exists.",
  inputFormat: "n, n integers, then target.",
  outputFormat: "Print two zero-based indices or -1.",
  cases: [["4\n2 7 11 15\n9", "0 1"], ["5\n3 2 4 6 8\n11", "0 4"], ["3\n1 2 3\n20", "-1"]],
});
medium({
  slug: "best-contiguous-total",
  title: "Best Contiguous Total",
  tags: ["Array", "Dynamic Programming"],
  statement: "Find the greatest sum of any non-empty contiguous segment.",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print the maximum segment sum.",
  cases: [["9\n-2 1 -3 4 -1 2 1 -5 4", "6"], ["3\n-8 -2 -5", "-2"], ["1\n7", "7"]],
});
medium({
  slug: "product-from-other-positions",
  title: "Product From Other Positions",
  tags: ["Array", "Prefix Product"],
  statement: "For each position, print the product of every other value without using division.",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print n products separated by spaces.",
  cases: [["4\n1 2 3 4", "24 12 8 6"], ["3\n-1 1 0", "0 0 -1"], ["2\n5 7", "7 5"]],
});
medium({
  slug: "longest-distinct-window",
  title: "Longest Distinct Window",
  tags: ["String", "Sliding Window"],
  statement: "Find the length of the longest substring with no repeated character.",
  inputFormat: "One non-empty token.",
  outputFormat: "Print one integer.",
  cases: [["abcaef", "5"], ["aaaa", "1"], ["pwwkew", "3"]],
});
medium({
  slug: "target-sum-segment-count",
  title: "Target-Sum Segment Count",
  tags: ["Array", "Prefix Sum"],
  statement: "Count contiguous segments whose values sum exactly to target. Values may be negative.",
  inputFormat: "n, n integers, then target.",
  outputFormat: "Print the number of segments.",
  cases: [["5\n1 1 1 1 1\n2", "4"], ["3\n1 -1 1\n1", "3"], ["4\n2 3 1 2\n20", "0"]],
});
medium({
  slug: "shortest-threshold-segment",
  title: "Shortest Threshold Segment",
  tags: ["Array", "Sliding Window"],
  statement: "Find the shortest contiguous segment with sum at least target. All array values are positive; print 0 if no such segment exists.",
  inputFormat: "n, n positive integers, then target.",
  outputFormat: "Print the minimum segment length or 0.",
  cases: [["6\n2 3 1 2 4 3\n7", "2"], ["3\n1 1 1\n8", "0"], ["4\n5 1 1 1\n5", "1"]],
});
medium({
  slug: "top-k-frequent-values",
  title: "Top K Frequent Values",
  tags: ["Array", "Hash Map", "Sorting"],
  statement: "Print the k most frequent values. Break frequency ties by smaller numeric value first.",
  inputFormat: "n, n integers, then k.",
  outputFormat: "Print k values separated by spaces.",
  cases: [["6\n1 1 1 2 2 3\n2", "1 2"], ["5\n4 4 3 3 9\n2", "3 4"], ["4\n8 7 6 5\n1", "5"]],
});
medium({
  slug: "merge-touching-ranges",
  title: "Merge Overlapping Ranges",
  tags: ["Array", "Sorting"],
  statement: "Merge overlapping closed intervals and print the merged intervals in increasing order.",
  inputFormat: "n followed by n pairs start end.",
  outputFormat: "Print one merged start end pair per line.",
  cases: [["4\n1 3\n2 6\n8 10\n9 12", "1 6\n8 12"], ["3\n1 4\n4 5\n7 8", "1 5\n7 8"], ["1\n-3 2", "-3 2"]],
});
medium({
  slug: "insert-sorted-range",
  title: "Insert Sorted Range",
  tags: ["Array", "Intervals"],
  statement: "Insert one interval into a sorted list of disjoint closed intervals, merging overlaps.",
  inputFormat: "n, n interval pairs, then the new interval start and end.",
  outputFormat: "Print the resulting intervals, one pair per line.",
  cases: [["3\n1 2\n5 7\n9 12\n6 10", "1 2\n5 12"], ["2\n2 4\n8 10\n5 6", "2 4\n5 6\n8 10"], ["0\n\n3 5", "3 5"]],
});
medium({
  slug: "minimum-room-count",
  title: "Minimum Room Count",
  tags: ["Array", "Intervals", "Sorting"],
  statement: "Find the minimum rooms needed so that intervals with a shared endpoint can use the same room.",
  inputFormat: "n followed by n start end pairs.",
  outputFormat: "Print the required number of rooms.",
  cases: [["3\n0 30\n5 10\n15 20", "2"], ["3\n1 2\n2 3\n3 4", "1"], ["0", "0"]],
});
medium({
  slug: "clockwise-grid-turn",
  title: "Clockwise Grid Turn",
  tags: ["Matrix"],
  statement: "Rotate a square matrix 90 degrees clockwise.",
  inputFormat: "n followed by an n by n matrix.",
  outputFormat: "Print the rotated matrix.",
  cases: [["3\n1 2 3\n4 5 6\n7 8 9", "7 4 1\n8 5 2\n9 6 3"], ["2\n1 2\n3 4", "3 1\n4 2"], ["1\n5", "5"]],
});
medium({
  slug: "spiral-grid-walk",
  title: "Spiral Grid Walk",
  tags: ["Matrix", "Simulation"],
  statement: "Visit every matrix cell clockwise from the top-left corner and print the values in that order.",
  inputFormat: "r c followed by an r by c matrix.",
  outputFormat: "Print all values in spiral order.",
  cases: [["3 3\n1 2 3\n4 5 6\n7 8 9", "1 2 3 6 9 8 7 4 5"], ["2 4\n1 2 3 4\n5 6 7 8", "1 2 3 4 8 7 6 5"], ["1 3\n4 5 6", "4 5 6"]],
});
medium({
  slug: "rotated-sequence-search",
  title: "Rotated Sequence Search",
  tags: ["Array", "Binary Search"],
  statement: "Search a strictly increasing sequence rotated at an unknown pivot. Print the target index or -1.",
  inputFormat: "n, n rotated values, then target.",
  outputFormat: "Print a zero-based index.",
  cases: [["7\n4 5 6 7 0 1 2\n0", "4"], ["5\n6 7 1 2 4\n3", "-1"], ["1\n8\n8", "0"]],
});
medium({
  slug: "next-greater-neighbor",
  title: "Next Greater Neighbor",
  tags: ["Array", "Stack"],
  statement: "For each value, print the first greater value to its right, or -1 when none exists.",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print n answers separated by spaces.",
  cases: [["4\n2 1 2 4", "4 2 4 -1"], ["3\n5 4 3", "-1 -1 -1"], ["1\n7", "-1"]],
});
medium({
  slug: "warmer-day-distance",
  title: "Warmer Day Distance",
  tags: ["Array", "Stack"],
  statement: "For each day, report how many days later the next strictly warmer temperature occurs; use zero if none exists.",
  inputFormat: "n followed by n temperatures.",
  outputFormat: "Print n distances separated by spaces.",
  cases: [["8\n73 74 75 71 69 72 76 73", "1 1 4 2 1 1 0 0"], ["3\n30 20 10", "0 0 0"], ["1\n50", "0"]],
});
medium({
  slug: "postfix-expression-result",
  title: "Postfix Expression Result",
  tags: ["Stack", "Math"],
  statement: "Evaluate a valid postfix expression containing integers and the operators +, -, *, and /; division truncates toward zero.",
  inputFormat: "n followed by n space-separated tokens.",
  outputFormat: "Print the integer result.",
  cases: [["5\n2 1 + 3 * 4 -", "5"], ["3\n8 3 /", "2"], ["3\n5 9 - 2 *", "-8"]],
});
medium({
  slug: "fewest-coin-pieces",
  title: "Fewest Coin Pieces",
  tags: ["Dynamic Programming"],
  statement: "Using unlimited coins of the given denominations, find the fewest coins that total amount; print -1 when impossible.",
  inputFormat: "n, n positive coin values, then amount.",
  outputFormat: "Print the minimum number of coins or -1.",
  cases: [["3\n1 2 5\n11", "3"], ["2\n2 4\n7", "-1"], ["1\n3\n0", "0"]],
});
medium({
  slug: "coin-combination-count",
  title: "Coin Combination Count",
  tags: ["Dynamic Programming"],
  statement: "Count unordered combinations that make amount using unlimited coins of each distinct denomination.",
  inputFormat: "n, n distinct positive coin values, then amount.",
  outputFormat: "Print the number of combinations.",
  cases: [["3\n1 2 5\n5", "4"], ["2\n2 3\n7", "1"], ["1\n4\n3", "0"]],
});
medium({
  slug: "increasing-trail-length",
  title: "Increasing Trail Length",
  tags: ["Array", "Dynamic Programming", "Binary Search"],
  statement: "Find the length of the longest strictly increasing subsequence; its values need not be adjacent.",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print one integer.",
  cases: [["8\n10 9 2 5 3 7 101 18", "4"], ["4\n5 5 5 5", "1"], ["5\n1 2 3 4 5", "5"]],
});
medium({
  slug: "shared-subsequence-length",
  title: "Shared Subsequence Length",
  tags: ["String", "Dynamic Programming"],
  statement: "Find the length of the longest subsequence common to two lowercase strings.",
  inputFormat: "Two lowercase tokens.",
  outputFormat: "Print the length.",
  cases: [["abcde ace", "3"], ["abc def", "0"], ["stone tones", "4"]],
});
medium({
  slug: "minimum-edit-steps",
  title: "Minimum Edit Steps",
  tags: ["String", "Dynamic Programming"],
  statement: "Find the minimum insertions, deletions, and substitutions needed to transform one token into another.",
  inputFormat: "Two lowercase tokens.",
  outputFormat: "Print the minimum number of edits.",
  cases: [["kitten sitting", "3"], ["same same", "0"], ["a b", "1"]],
});
medium({
  slug: "routes-around-blocked-cells",
  title: "Routes Around Blocked Cells",
  tags: ["Matrix", "Dynamic Programming"],
  statement: "Count paths from the top-left to bottom-right of a grid, moving only right or down. A 1 is blocked and a 0 is open.",
  inputFormat: "r c followed by an r by c grid of zeroes and ones.",
  outputFormat: "Print the number of valid paths.",
  cases: [["3 3\n0 0 0\n0 1 0\n0 0 0", "2"], ["2 2\n0 1\n0 0", "1"], ["1 1\n0", "1"]],
});
medium({
  slug: "island-region-count",
  title: "Island Region Count",
  tags: ["Matrix", "Graph", "BFS"],
  statement: "Count groups of land cells (1) connected horizontally or vertically in a binary grid.",
  inputFormat: "r c followed by an r by c binary grid.",
  outputFormat: "Print the number of islands.",
  cases: [["4 5\n1 1 0 0 0\n1 1 0 0 1\n0 0 1 0 1\n0 0 0 1 1", "3"], ["2 2\n0 0\n0 0", "0"], ["1 3\n1 1 1", "1"]],
});
medium({
  slug: "shortest-open-grid-route",
  title: "Shortest Open Grid Route",
  tags: ["Matrix", "Graph", "BFS"],
  statement: "Find the fewest moves from the top-left to bottom-right cell. Move in four directions through zeroes; ones are blocked. A single open cell has distance zero.",
  inputFormat: "r c followed by an r by c grid.",
  outputFormat: "Print the distance or -1 when unreachable.",
  cases: [["3 3\n0 0 0\n1 1 0\n0 0 0", "4"], ["2 2\n0 1\n1 0", "-1"], ["1 1\n0", "0"]],
});
medium({
  slug: "course-plan-cycle-check",
  title: "Course Plan Cycle Check",
  tags: ["Graph", "Topological Sort"],
  statement: "Determine whether all courses can be completed given directed prerequisite pairs.",
  inputFormat: "n m followed by m directed edges u v.",
  outputFormat: "Print YES if the graph is acyclic; otherwise print NO.",
  cases: [["4 3\n0 1\n1 2\n2 3", "YES"], ["3 3\n0 1\n1 2\n2 0", "NO"], ["2 0", "YES"]],
});
medium({
  slug: "kth-largest-value",
  title: "Kth Largest Value",
  tags: ["Array", "Heap", "Sorting"],
  statement: "Find the kth largest value, counting duplicates as separate positions.",
  inputFormat: "n, then n integers, then k (1 <= k <= n).",
  outputFormat: "Print one integer.",
  cases: [["6\n3 2 1 5 6 4\n2", "5"], ["4\n7 7 2 1\n3", "2"], ["1\n-9\n1", "-9"]],
});
medium({
  slug: "two-trade-profit",
  title: "Two-Trade Profit",
  tags: ["Array", "Dynamic Programming"],
  statement: "Given daily prices, calculate the greatest profit possible using at most two buy-then-sell trades. You cannot hold multiple shares.",
  inputFormat: "n followed by n non-negative prices.",
  outputFormat: "Print the maximum profit.",
  cases: [["6\n3 3 5 0 0 3", "5"], ["5\n7 6 4 3 1", "0"], ["4\n1 2 3 4", "3"]],
});
medium({
  slug: "digit-decoding-count",
  title: "Digit Decoding Count",
  tags: ["String", "Dynamic Programming"],
  statement: "Count ways to decode a digit string where 1 through 26 map to letters. A code cannot start with zero.",
  inputFormat: "One token containing digits.",
  outputFormat: "Print the number of decodings.",
  cases: [["226", "3"], ["06", "0"], ["111", "3"]],
});
medium({
  slug: "dictionary-word-segmentation",
  title: "Dictionary Word Segmentation",
  tags: ["String", "Dynamic Programming"],
  statement: "Check whether text can be split into one or more dictionary words.",
  inputFormat: "A lowercase text token, dictionary size n, then n lowercase words.",
  outputFormat: "Print YES or NO.",
  cases: [["codeblock 3\ncode block codeb", "YES"], ["fastchat 2\nfast chat", "YES"], ["planet 2\nplan netx", "NO"]],
});
medium({
  slug: "minimum-cost-grid-route",
  title: "Minimum Cost Grid Route",
  tags: ["Matrix", "Dynamic Programming"],
  statement: "Find the minimum sum along a path from the top-left to bottom-right, moving only right or down. Include both endpoint cells.",
  inputFormat: "r c followed by an r by c matrix of non-negative costs.",
  outputFormat: "Print the minimum path cost.",
  cases: [["3 3\n1 3 1\n1 5 1\n4 2 1", "7"], ["2 3\n1 2 3\n4 5 6", "12"], ["1 1\n8", "8"]],
});

// Hard challenges
const hard = (problem) => addProblem({ ...problem, difficulty: "Hard" });
hard({
  slug: "median-of-two-ordered-lines",
  title: "Median of Two Ordered Lines",
  tags: ["Array", "Binary Search"],
  statement: "Find the median of two sorted integer sequences. Their combined length is always positive.",
  inputFormat: "n m, then n sorted integers, then m sorted integers.",
  outputFormat: "Print the median as an integer or a decimal ending in .5.",
  cases: [["2 1\n1 3\n2", "2"], ["2 2\n1 2\n3 4", "2.5"], ["0 1\n\n9", "9"]],
});
hard({
  slug: "largest-bar-rectangle",
  title: "Largest Bar Rectangle",
  tags: ["Array", "Stack"],
  statement: "Given bar heights, find the largest rectangle that fits entirely beneath consecutive bars.",
  inputFormat: "n followed by n non-negative heights.",
  outputFormat: "Print the maximum rectangle area.",
  cases: [["6\n2 1 5 6 2 3", "10"], ["4\n2 2 2 2", "8"], ["1\n7", "7"]],
});
hard({
  slug: "largest-filled-grid-rectangle",
  title: "Largest Filled Grid Rectangle",
  tags: ["Matrix", "Stack", "Dynamic Programming"],
  statement: "Find the maximum-area rectangle containing only ones in a binary matrix.",
  inputFormat: "r c followed by an r by c binary matrix.",
  outputFormat: "Print the maximum rectangle area.",
  cases: [["4 5\n1 0 1 0 0\n1 0 1 1 1\n1 1 1 1 1\n1 0 0 1 0", "6"], ["2 3\n0 0 0\n0 0 0", "0"], ["2 2\n1 1\n1 1", "4"]],
});
hard({
  slug: "queen-board-arrangements",
  title: "Queen Board Arrangements",
  tags: ["Backtracking"],
  statement: "Count placements of n queens on an n by n board so that no two queens share a row, column, or diagonal.",
  inputFormat: "One integer n, where 1 <= n <= 12.",
  outputFormat: "Print the number of valid arrangements.",
  cases: [["4", "2"], ["1", "1"], ["5", "10"]],
});
hard({
  slug: "inversion-pair-total",
  title: "Inversion Pair Total",
  tags: ["Array", "Merge Sort"],
  statement: "Count pairs i < j for which values[i] > values[j].",
  inputFormat: "n followed by n integers.",
  outputFormat: "Print the inversion count.",
  cases: [["5\n2 4 1 3 5", "3"], ["4\n4 3 2 1", "6"], ["3\n1 1 1", "0"]],
});
hard({
  slug: "ordered-grid-kth-value",
  title: "Ordered Grid Kth Value",
  tags: ["Matrix", "Heap", "Binary Search"],
  statement: "Each row and column of the matrix is sorted ascending. Find the kth smallest value.",
  inputFormat: "r c, then the matrix, then k (one-based).",
  outputFormat: "Print the kth smallest value.",
  cases: [["3 3\n1 5 9\n10 11 13\n12 13 15\n8", "13"], ["2 2\n-4 1\n0 7\n2", "0"], ["1 3\n2 5 8\n3", "8"]],
});
hard({
  slug: "wildcard-dot-star-match",
  title: "Wildcard Dot-Star Match",
  tags: ["String", "Dynamic Programming"],
  statement: "Check whether a full text matches a pattern where '.' matches one character and '*' repeats the preceding pattern character zero or more times.",
  inputFormat: "Two tokens: text and pattern.",
  outputFormat: "Print YES for a full match and NO otherwise.",
  cases: [["aab c*a*b", "YES"], ["mississippi mis*is*p*.", "NO"], ["ab .*", "YES"]],
});
hard({
  slug: "source-subsequence-count",
  title: "Source Subsequence Count",
  tags: ["String", "Dynamic Programming"],
  statement: "Count distinct ways the target can be formed by deleting characters from source without changing the order of the remaining characters.",
  inputFormat: "Two lowercase tokens: source and target.",
  outputFormat: "Print the number of ways.",
  cases: [["babgbag bag", "5"], ["abc ac", "1"], ["abc d", "0"]],
});
hard({
  slug: "palindrome-cut-minimum",
  title: "Palindrome Cut Minimum",
  tags: ["String", "Dynamic Programming"],
  statement: "Split a token into palindromic substrings using the fewest cuts.",
  inputFormat: "One lowercase token.",
  outputFormat: "Print the minimum number of cuts.",
  cases: [["aab", "1"], ["racecar", "0"], ["abccbc", "2"]],
});
hard({
  slug: "negative-edge-shortest-route",
  title: "Negative-Edge Shortest Route",
  tags: ["Graph", "Bellman-Ford"],
  statement: "Find the shortest directed path from source to target in a graph with negative edges and no reachable negative cycle.",
  inputFormat: "n m, then m edges u v weight, then source and target. Vertices are numbered 0 through n-1.",
  outputFormat: "Print the shortest distance, or -1 if the target is unreachable.",
  cases: [["4 5\n0 1 4\n0 2 5\n1 2 -2\n1 3 6\n2 3 3\n0 3", "5"], ["3 1\n0 1 2\n0 2", "-1"], ["2 1\n0 1 -7\n0 1", "-7"]],
});
hard({
  slug: "strongly-connected-group-count",
  title: "Strongly Connected Group Count",
  tags: ["Graph", "DFS"],
  statement: "Count strongly connected components in a directed graph.",
  inputFormat: "n m followed by m directed edges u v, with vertices numbered 0 through n-1.",
  outputFormat: "Print the component count.",
  cases: [["5 5\n0 1\n1 2\n2 0\n1 3\n3 4", "3"], ["3 3\n0 1\n1 2\n2 0", "1"], ["4 0", "4"]],
});
hard({
  slug: "mutable-range-sum-ledger",
  title: "Mutable Range Sum Ledger",
  tags: ["Array", "Fenwick Tree", "Segment Tree"],
  statement: "Maintain an integer array with point updates and inclusive range-sum queries.",
  inputFormat: "n, n integers, q, then q operations: 'U index value' updates a zero-based index; 'Q left right' asks for an inclusive sum.",
  outputFormat: "Print one answer for every Q operation.",
  cases: [["4\n1 2 3 4\n4\nQ 0 2\nU 1 5\nQ 1 3\nQ 0 3", "6\n12\n13"], ["2\n-1 4\n2\nQ 0 1\nU 0 7", "3"], ["1\n8\n1\nQ 0 0", "8"]],
});
hard({
  slug: "maximum-xor-pair",
  title: "Maximum XOR Pair",
  tags: ["Array", "Trie", "Bit Manipulation"],
  statement: "Find the maximum bitwise XOR of any two distinct values in the non-negative sequence.",
  inputFormat: "n followed by n non-negative integers; n >= 2.",
  outputFormat: "Print the maximum XOR value.",
  cases: [["4\n3 10 5 25", "28"], ["3\n0 0 1", "1"], ["2\n8 15", "7"]],
});
hard({
  slug: "sliding-window-medians",
  title: "Sliding Window Medians",
  tags: ["Array", "Heap", "Sliding Window"],
  statement: "For every contiguous window of size k, print its median. An even-sized window uses the mean of its two middle values.",
  inputFormat: "n, n integers, then window size k.",
  outputFormat: "Print medians separated by spaces; use .5 when needed.",
  cases: [["5\n1 3 -1 -3 5\n3", "1 -1 -1"], ["4\n1 2 3 4\n2", "1.5 2.5 3.5"], ["3\n7 7 7\n1", "7 7 7"]],
});
hard({
  slug: "unique-search-tree-count",
  title: "Unique Search Tree Count",
  tags: ["Dynamic Programming", "Combinatorics"],
  statement: "Count structurally distinct binary search trees that can be formed using keys 1 through n.",
  inputFormat: "One integer n, where 0 <= n <= 19.",
  outputFormat: "Print the count.",
  cases: [["3", "5"], ["0", "1"], ["4", "14"]],
});
hard({
  slug: "matrix-chain-work",
  title: "Matrix Chain Work",
  tags: ["Dynamic Programming"],
  statement: "Given matrix dimensions, find the fewest scalar multiplications needed to multiply the entire chain.",
  inputFormat: "n, followed by n+1 positive dimensions; matrix i has dimensions d[i] by d[i+1].",
  outputFormat: "Print the minimum multiplication count.",
  cases: [["3\n10 30 5 60", "4500"], ["1\n4 7", "0"], ["4\n40 20 30 10 30", "26000"]],
});
hard({
  slug: "shortest-subsequence-window",
  title: "Shortest Subsequence Window",
  tags: ["String", "Dynamic Programming"],
  statement: "Find the length of the shortest contiguous substring of source in which target appears as a subsequence. Print -1 if impossible.",
  inputFormat: "Two lowercase tokens: source and target.",
  outputFormat: "Print the minimum window length or -1.",
  cases: [["abcdebdde bde", "4"], ["abc xyz", "-1"], ["aaaa aa", "2"]],
});
hard({
  slug: "tree-diameter-length",
  title: "Tree Diameter Length",
  tags: ["Tree", "Graph", "BFS"],
  statement: "Find the maximum number of edges on a path between any two vertices of an unweighted tree.",
  inputFormat: "n followed by n-1 undirected edges; vertices are numbered 0 through n-1.",
  outputFormat: "Print the diameter in edges.",
  cases: [["5\n0 1\n1 2\n1 3\n3 4", "3"], ["1", "0"], ["4\n0 1\n0 2\n0 3", "2"]],
});
hard({
  slug: "source-to-sink-maximum-flow",
  title: "Source-to-Sink Maximum Flow",
  tags: ["Graph", "Max Flow"],
  statement: "Find the maximum flow from source s to sink t in a directed graph with non-negative edge capacities.",
  inputFormat: "n m, then m edges u v capacity, then source s and sink t. Vertices are numbered 0 through n-1.",
  outputFormat: "Print the maximum flow.",
  cases: [["4 5\n0 1 3\n0 2 2\n1 2 1\n1 3 2\n2 3 3\n0 3", "5"], ["3 1\n0 1 4\n0 2", "0"], ["2 1\n0 1 9\n0 1", "9"]],
});
hard({
  slug: "maximum-sum-grid-rectangle",
  title: "Maximum Sum Grid Rectangle",
  tags: ["Matrix", "Dynamic Programming"],
  statement: "Find the greatest sum among all non-empty axis-aligned rectangular regions of the matrix.",
  inputFormat: "r c followed by an r by c matrix of integers.",
  outputFormat: "Print the maximum rectangle sum.",
  cases: [["4 5\n1 2 -1 -4 -20\n-8 -3 4 2 1\n3 8 10 1 3\n-4 -1 1 7 -6", "29"], ["2 2\n-5 -2\n-3 -4", "-2"], ["1 3\n2 -1 4", "5"]],
});

if (problems.length !== 100) {
  throw new Error(`Problem bank must contain 100 entries; found ${problems.length}.`);
}
if (new Set(problems.map((problem) => problem.slug)).size !== problems.length) {
  throw new Error("Problem slugs must be unique.");
}

const counts = problems.reduce(
  (result, problem) => {
    result[problem.difficulty]++;
    return result;
  },
  { Easy: 0, Medium: 0, Hard: 0 },
);
if (counts.Easy !== 50 || counts.Medium !== 30 || counts.Hard !== 20) {
  throw new Error(`Unexpected difficulty distribution: ${JSON.stringify(counts)}.`);
}

export default problems;
