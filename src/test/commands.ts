import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

const execute = promisify(execFile);
const MAX_LOG_LENGTH = 1024 * 1024;

type Exit = {
  code: number | null;
  signal: NodeJS.Signals | null;
  error?: Error;
};

export function startCommand(
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env,
) {
  const childEnv = { ...env };
  // A nested node:test runner must use its own reporter, not the parent's IPC protocol.
  delete childEnv.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, args, {
    cwd,
    env: childEnv,
    stdio: ["ignore", "pipe", "pipe"],
    detached: process.platform !== "win32",
  });
  let stdout = "";
  let stderr = "";
  let finished = false;
  child.stdout.setEncoding("utf8").on("data", (data: string) => {
    stdout = (stdout + data).slice(-MAX_LOG_LENGTH);
  });
  child.stderr.setEncoding("utf8").on("data", (data: string) => {
    stderr = (stderr + data).slice(-MAX_LOG_LENGTH);
  });
  const exited = new Promise<Exit>((resolve) => {
    child.once("error", (error) => {
      finished = true;
      resolve({ code: null, signal: null, error });
    });
    child.once("close", (code, signal) => {
      finished = true;
      resolve({ code, signal });
    });
  });
  return {
    child,
    exited,
    isFinished: () => finished,
    stdout: () => stdout,
    logs: () => `stdout:\n${stdout}\nstderr:\n${stderr}`,
  };
}

export async function within<T>(
  promise: Promise<T>,
  ms: number,
  label: string,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${label} timed out after ${ms}ms`)),
          ms,
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function forceStop(command: ReturnType<typeof startCommand>) {
  const { child, exited } = command;
  if (child.pid === undefined || command.isFinished()) return;
  if (process.platform === "win32") {
    // npm scripts can have descendants. Terminate only this test's process tree.
    if (child.exitCode === null && child.signalCode === null) {
      await execute("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        timeout: 5_000,
      }).catch(() => child.kill("SIGKILL"));
    }
  } else {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch (error) {
      if (
        !(error instanceof Error && "code" in error && error.code === "ESRCH")
      ) {
        throw error;
      }
    }
  }
  await within(exited, 5_000, "process cleanup");
}

export async function runCommand(
  label: string,
  args: string[],
  cwd: string,
  timeout = 60_000,
) {
  const command = startCommand(args, cwd);
  try {
    const exit = await within(command.exited, timeout, label);
    assert.ifError(exit.error);
    assert.equal(
      exit.code,
      0,
      `${label} exited with ${exit.code ?? exit.signal}`,
    );
    return command.stdout();
  } catch (error) {
    await forceStop(command);
    throw new Error(`${label} failed: ${String(error)}\n${command.logs()}`);
  }
}

export function runNpm(
  label: string,
  args: string[],
  cwd: string,
  timeout?: number,
) {
  const npmCli = process.env.npm_execpath;
  assert.ok(npmCli, "Run the end-to-end suite using npm run test:e2e");
  return runCommand(label, [npmCli, ...args], cwd, timeout);
}
