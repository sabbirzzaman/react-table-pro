/*
 * Lets the page call one async function that runs in a Web Worker, so slow work
 * doesn't freeze the page. `answerWorkerCalls` goes in the worker file.
 */

type Call<Input> = { id: number; input: Input };
type Answer<Output> = { id: number } & ({ output: Output } | { error: string });

/** The worker starts on the first call and then stays. After an error, the next call starts a new one. */
export function createWorkerCall<Input, Output>(startWorker: () => Worker) {
  type Pending = { resolve: (output: Output) => void; reject: (error: Error) => void };

  let worker: Worker | null = null;
  let lastId = 0;
  const pending = new Map<number, Pending>();

  const stop = (reason: string) => {
    worker?.terminate();
    worker = null;
    for (const { reject } of pending.values()) reject(new Error(reason));
    pending.clear();
  };

  const start = () => {
    const started = startWorker();
    started.onmessage = ({ data }: MessageEvent<Answer<Output>>) => {
      // Loading a part of the worker may have failed, so don't keep it around.
      if ("error" in data) return stop(data.error);
      pending.get(data.id)?.resolve(data.output);
      pending.delete(data.id);
    };
    started.onerror = (event) => stop(event.message || "The worker couldn't be loaded");
    return started;
  };

  return (input: Input) =>
    new Promise<Output>((resolve, reject) => {
      worker ??= start();
      const id = ++lastId;
      pending.set(id, { resolve, reject });
      worker.postMessage({ id, input } satisfies Call<Input>);
    });
}

export function answerWorkerCalls<Input, Output>(run: (input: Input) => Promise<Output>) {
  self.onmessage = async ({ data: { id, input } }: MessageEvent<Call<Input>>) => {
    let answer: Answer<Output>;
    try {
      answer = { id, output: await run(input) };
    } catch (error) {
      answer = { id, error: String(error) };
    }
    self.postMessage(answer);
  };
}
