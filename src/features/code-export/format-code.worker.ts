import { answerWorkerCalls } from "@/lib/worker-call";

import { formatCode } from "./format-code";
import type { CodeInput } from "./types";

answerWorkerCalls(({ code, language }: CodeInput) => formatCode(code, language));
