export interface PythonRunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
  unavailableReason?: string;
}

/**
 * Runs Python inside an isolated Web Worker using Pyodide (WebAssembly) when reachable.
 * Never uses eval() and never sends code to the application server.
 */
export function runPythonInBrowserSandbox(code: string, timeoutMs = 12000): Promise<PythonRunResult> {
  return new Promise((resolve) => {
    if (!code.trim()) {
      resolve({
        ok: false,
        stdout: '',
        stderr: 'Cannot execute an empty Python script.',
        durationMs: 0,
      });
      return;
    }

    if (typeof Worker === 'undefined') {
      resolve({
        ok: false,
        stdout: '',
        stderr: '',
        durationMs: 0,
        unavailableReason: 'Web Workers are not supported in this browser environment.',
      });
      return;
    }

    const workerScript = `
      let pyodideInstance = null;
      self.onmessage = async (event) => {
        const { code } = event.data;
        const start = performance.now();
        try {
          if (!pyodideInstance) {
            importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js");
            pyodideInstance = await loadPyodide({
              indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/"
            });
          }
          let out = [];
          let err = [];
          pyodideInstance.setStdout({ batched: (msg) => out.push(msg) });
          pyodideInstance.setStderr({ batched: (msg) => err.push(msg) });
          await pyodideInstance.runPythonAsync(code);
          self.postMessage({
            ok: true,
            stdout: out.join("\\n"),
            stderr: err.join("\\n"),
            durationMs: Math.round(performance.now() - start)
          });
        } catch (e) {
          const msg = e && e.message ? e.message : String(e);
          const isLoadError = msg.includes("importScripts") || msg.includes("Failed to fetch") || msg.includes("NetworkError");
          self.postMessage({
            ok: false,
            stdout: "",
            stderr: isLoadError ? "" : msg,
            durationMs: Math.round(performance.now() - start),
            unavailableReason: isLoadError
              ? "WebAssembly Python runtime (Pyodide) could not be loaded in this offline or restricted browser environment. Static analysis remains fully active locally."
              : undefined
          });
        }
      };
    `;

    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve({
        ok: false,
        stdout: '',
        stderr: `Execution timed out after ${timeoutMs / 1000}s (possible infinite loop).`,
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (e: MessageEvent<PythonRunResult>) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve(e.data);
    };

    worker.onerror = () => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve({
        ok: false,
        stdout: '',
        stderr: '',
        durationMs: 0,
        unavailableReason:
          'Browser sandbox worker could not initialize WebAssembly Python. Static analysis and complexity tools remain available offline.',
      });
    };

    worker.postMessage({ code });
  });
}
