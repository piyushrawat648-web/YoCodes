import { Problem, Submission } from "../models/index.js";
import { judge, supportedLanguages } from "../services/judge.js";

function validateExecutionInput(req, res) {
  const { sourceCode, language } = req.body;
  if (!supportedLanguages.includes(language)) {
    res.status(400).json({ message: "Choose a supported programming language." });
    return false;
  }
  if (typeof sourceCode !== "string" || !sourceCode.trim()) {
    res.status(400).json({ message: "Source code is required." });
    return false;
  }
  return true;
}

function normalizeOutput(output) {
  return String(output ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

async function evaluateCases(sourceCode, language, cases) {
  let passed = 0;
  const testResults = [];

  for (const [index, testCase] of cases.entries()) {
    const result = await judge({
      sourceCode,
      language,
      stdin: testCase.input,
    });
    if (result.status === "Judge Unavailable") {
      return {
        ...result,
        passed,
        total: cases.length,
        testResults,
      };
    }

    const matches =
      result.status === "Accepted" &&
      normalizeOutput(result.stdout) === normalizeOutput(testCase.output);
    if (matches) passed++;

    const testResult = {
      caseNumber: index + 1,
      status: matches
        ? "Passed"
        : result.status === "Accepted"
          ? "Wrong Answer"
          : result.status,
      hidden: Boolean(testCase.hidden),
    };

    if (!testCase.hidden) {
      testResult.input = testCase.input;
      testResult.expected = testCase.output;
      testResult.actual = result.stdout;
    }
    testResults.push(testResult);

    if (!matches) {
      const message =
        result.status !== "Accepted"
          ? result.stderr || result.message || result.status
          : testCase.hidden
            ? "A hidden test case did not pass."
            : "Output did not match the expected result.";
      return {
        status: result.status === "Accepted" ? "Wrong Answer" : result.status,
        message,
        passed,
        total: cases.length,
        testResults,
        ...(testCase.hidden
          ? {}
          : { stdout: result.stdout, stderr: result.stderr }),
      };
    }
  }

  return {
    status: "Accepted",
    message: `All ${cases.length} test cases passed.`,
    passed,
    total: cases.length,
    testResults,
  };
}

export async function listProblems(req, res) {
  const { search = "", difficulty = "", ids = "" } = req.query;
  const query = { active: true };
  if (difficulty && difficulty !== "All") query.difficulty = difficulty;
  if (search) query.title = { $regex: search, $options: "i" };
  if (ids) query._id = { $in: ids.split(",") };
  const problems = await Problem.find(query)
    .select("-testCases")
    .sort({ createdAt: 1 });
  res.json(problems);
}

export async function getProblem(req, res) {
  const problem = await Problem.findOne({
    slug: req.params.slug,
    active: true,
  }).select("-testCases");
  if (!problem) return res.status(404).json({ message: "Problem not found." });
  res.json(problem);
}

export async function runProblem(req, res) {
  if (!validateExecutionInput(req, res)) return;
  const problem = await Problem.findById(req.params.id);
  if (!problem || !problem.active) {
    return res.status(404).json({ message: "Problem not found." });
  }

  try {
    const sampleCases = problem.examples.map((example) => ({
      input: example.input,
      output: example.output,
      hidden: false,
    }));
    const result = await evaluateCases(
      req.body.sourceCode,
      req.body.language,
      sampleCases,
    );
    res.json(result);
  } catch (error) {
    res.status(503).json({
      status: "Judge Unavailable",
      message: error.message || "Code execution service error.",
    });
  }
}

export async function submitProblem(req, res) {
  if (!validateExecutionInput(req, res)) return;
  const problem = await Problem.findById(req.params.id);
  if (!problem || !problem.active) {
    return res.status(404).json({ message: "Problem not found." });
  }

  let result;
  try {
    result = await evaluateCases(
      req.body.sourceCode,
      req.body.language,
      problem.testCases,
    );
  } catch (error) {
    result = {
      status: "Judge Unavailable",
      message: error.message || "Judge service error.",
      passed: 0,
      total: problem.testCases.length,
      testResults: [],
    };
  }

  const submission = await Submission.create({
    user: req.user._id,
    problem: problem._id,
    language: req.body.language,
    sourceCode: req.body.sourceCode,
    status: result.status,
    passed: result.passed || 0,
    total: result.total || problem.testCases.length,
    details: result,
  });
  const statusCode = result.status === "Judge Unavailable" ? 503 : 200;
  res.status(statusCode).json({ submission, result });
}

export async function getMySubmissions(req, res) {
  const submissions = await Submission.find({ user: req.user._id })
    .populate("problem", "title slug difficulty")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(submissions);
}

export async function getSolvedProblems(req, res) {
  const problemIds = await Submission.distinct("problem", {
    user: req.user._id,
    status: "Accepted",
  });
  const problems = await Problem.find({
    _id: { $in: problemIds },
    active: true,
  }).select("slug");
  res.json(problems.map((problem) => problem.slug));
}
