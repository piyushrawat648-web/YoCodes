const jdoodleLanguages = {
  javascript: { language: "nodejs", versionIndex: "5" },
  python: { language: "python3", versionIndex: "5" },
  cpp: { language: "cpp", versionIndex: "7" },
  c: { language: "c", versionIndex: "7" },
  java: { language: "java", versionIndex: "5" },
};

export const supportedLanguages = Object.keys(jdoodleLanguages);

function getExecutionStatus(output) {
  if (
    /time limit exceeded|execution timed out|timed out|\btimeout\b/i.test(
      output,
    )
  ) {
    return "Time Limit Exceeded";
  }
  if (
    /fatal error:|\berror:|syntaxerror:|cannot find symbol|compilation failed|compilation error/i.test(
      output,
    )
  ) {
    return "Compilation Error";
  }
  if (
    /traceback \(most recent call last\)|exception in thread|segmentation fault|referenceerror:|typeerror:|rangeerror:/i.test(
      output,
    )
  ) {
    return "Runtime Error";
  }
  return "Accepted";
}

export async function judge({ sourceCode, language, stdin }) {
  const languageConfig = jdoodleLanguages[language];
  if (!languageConfig) {
    throw new Error("Unsupported programming language.");
  }

  const clientId = process.env.JDOODLE_CLIENT_ID?.trim();
  const clientSecret = process.env.JDOODLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return {
      status: "Judge Unavailable",
      message: "Add JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET in server/.env.",
    };
  }

  const response = await fetch("https://api.jdoodle.com/v1/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clientId,
      clientSecret,
      script: sourceCode,
      stdin,
      language: languageConfig.language,
      versionIndex: languageConfig.versionIndex,
    }),
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(
      data.error || `JDoodle API returned HTTP ${response.status}.`,
    );
  }

  const output = typeof data.output === "string" ? data.output : "";
  const status = getExecutionStatus(output);
  return {
    status,
    stdout: output,
    stderr: status === "Accepted" ? "" : output,
    message: status === "Accepted" ? "" : output,
    time: data.cpuTime,
    memory: data.memory,
  };
}
