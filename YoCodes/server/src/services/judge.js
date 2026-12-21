const wandboxLanguages = {
  javascript: { compiler: "nodejs-20.17.0" },
  python: { compiler: "cpython-3.10.22" },
  cpp: { compiler: "gcc-13.2.0" },
  c: { compiler: "gcc-13.2.0-c" },
  java: { compiler: "openjdk-jdk-21+35" },
};

export const supportedLanguages = Object.keys(wandboxLanguages);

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

function prepareSourceCode(sourceCode, language) {
  if (language !== "java") return sourceCode;
  return sourceCode.replace(
    /\bpublic\s+class\s+([A-Za-z_$][\w$]*)/,
    "class $1",
  );
}

async function compileWithWandbox(languageConfig, sourceCode, stdin) {
  let lastError;
  const endpoints = [
    "https://wandbox.org/api/compile.json",
    "https://api.wandbox.org/api/compile.json",
  ];

  for (let attempt = 0; attempt < 3; attempt++) {
    const endpoint = endpoints[attempt % endpoints.length];

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: languageConfig.compiler,
          code: sourceCode,
          stdin: stdin ?? "",
        }),
      });
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        lastError = new Error(`Code execution API returned HTTP ${response.status}.`);
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        continue;
      }
      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        lastError = new Error(responseText || "Code execution API returned invalid JSON.");
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        continue;
      }
      if (!response.ok) {
        throw new Error(
          typeof data.message === "string"
            ? data.message
            : `Code execution API returned HTTP ${response.status}.`,
        );
      }

      const transientText = [
        data.compiler_error,
        data.compiler_message,
        data.program_error,
        data.program_message,
      ]
        .filter((value) => typeof value === "string")
        .join("\n");

      if (/OCI runtime error|clone: Resource temporarily unavailable/i.test(transientText)) {
        lastError = new Error(transientText);
        await new Promise((resolve) =>
          setTimeout(resolve, 500 * (attempt + 1)),
        );
        continue;
      }
      return data;
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error("Code execution request failed.");
      await new Promise((resolve) =>
        setTimeout(resolve, 400 * (attempt + 1)),
      );
    }
  }

  throw lastError || new Error("Code execution request failed.");
}

export async function judge({ sourceCode, language, stdin }) {
  const languageConfig = wandboxLanguages[language];
  if (!languageConfig) {
    throw new Error("Unsupported programming language.");
  }

  let data;
  try {
    data = await compileWithWandbox(
      languageConfig,
      prepareSourceCode(sourceCode, language),
      stdin,
    );
  } catch {
    return {
      status: "Failed",
      stdout: "",
      stderr: "",
      message: "Code execution failed.",
    };
  }

  const stdout =
    typeof data.program_output === "string" ? data.program_output : "";
  const diagnostics = [
    data.compiler_error,
    data.compiler_message,
    data.program_error,
    data.program_message,
  ]
    .filter((value) => typeof value === "string" && value.trim())
    .join("\n");

  const executionStatus = getExecutionStatus(diagnostics);
  let status = "Accepted";
  if (data.status && data.status !== "0") {
    if (executionStatus !== "Accepted") {
      status = executionStatus;
    } else if (
      typeof data.compiler_error === "string" && data.compiler_error.trim() ||
      typeof data.compiler_message === "string" && data.compiler_message.trim()
    ) {
      status = "Compilation Error";
    } else {
      status = "Runtime Error";
    }
  } else if (executionStatus !== "Accepted") {
    status = executionStatus;
  }
  return {
    status,
    stdout,
    stderr: status === "Accepted" ? "" : diagnostics,
    message: status === "Accepted" ? "" : diagnostics,
  };
}
