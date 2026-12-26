import type { LoadError, Row } from "../types";
import {
  findRowsPath,
  findTotals,
  getByPath,
  isPlainObject,
  isRowArray,
  resolvePath,
} from "./object-paths";

type LoadResult =
  | {
      rows: Row[];
      path: string;
      /** The keys in `path`. */
      keys: string[];
      /** Where the total number of rows might be, as keys. */
      totals: string[][];
    }
  | { error: LoadError };

const PASTE_INSTEAD = "copy a response and paste it under Paste JSON";

const fail = (message: string, fix: string, suggestedPath?: string): LoadResult => ({
  error: { message, fix, suggestedPath },
});

/** Loads rows from an endpoint. Leave `dataPath` empty to find them automatically. */
export async function fetchRows(url: string, dataPath: string): Promise<LoadResult> {
  if (!URL.canParse(url) || !/^https?:$/.test(new URL(url).protocol)) {
    return fail(
      "That isn't a complete web address.",
      "Start with https://, for example https://api.example.com/users.",
    );
  }
  const { host } = new URL(url);

  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch {
    // Browsers don't say which of the two it was.
    return fail(
      `Couldn't get data from ${host}.`,
      `Check the address. If it opens in a new tab, the API blocks requests from other sites (CORS): ${PASTE_INSTEAD}.`,
    );
  }
  if (!response.ok) return { error: describeStatus(response.status, host) };

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return fail(
      `${host} didn't answer with JSON.`,
      "Use the address of the API itself, not of a web page or its documentation.",
    );
  }

  return extractRows(payload, dataPath.trim());
}

/** Reads rows from pasted JSON. */
export function parseRows(text: string): LoadResult {
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch (error) {
    // Chrome and Firefox include the position, Safari doesn't.
    const line = /line (\d+)/.exec(String(error))?.[1];
    return fail(
      line ? `The JSON breaks at or just before line ${line}.` : "That isn't valid JSON.",
      "Look for a missing comma, a trailing comma or a key without double quotes.",
    );
  }
  return extractRows(payload, "");
}

function extractRows(payload: unknown, dataPath: string): LoadResult {
  const foundPath = findRowsPath(payload);
  const path = dataPath || foundPath;
  const rows = path === null ? undefined : getByPath(payload, path);
  if (path !== null && isRowArray(rows)) {
    return {
      rows,
      path,
      keys: resolvePath(payload, path) ?? [],
      totals: findTotals(payload, rows.length),
    };
  }

  if (dataPath) {
    if (Array.isArray(rows) && rows.length === 0) {
      return fail(`The list at "${dataPath}" is empty.`, "Load a response with at least one row.");
    }
    const message = `There is no list of rows at "${dataPath}".`;
    if (foundPath) return fail(message, `There is one at "${foundPath}".`, foundPath);
    if (foundPath === "") {
      return fail(message, "The response itself is the list, so leave the data path empty.", "");
    }
  }
  if (Array.isArray(payload) && payload.length === 0) {
    return fail("The list is empty.", "Load data with at least one row.");
  }
  if (isPlainObject(payload)) {
    const keys = Object.keys(payload).slice(0, 4).join(", ");
    return fail(
      "There is no list of rows in this data.",
      keys
        ? `It only has: ${keys}. Rows need to be a list of objects, like [{ "name": "Ada" }].`
        : 'Rows need to be a list of objects, like [{ "name": "Ada" }].',
    );
  }
  return fail(
    "This data isn't a list of rows.",
    'Each row needs to be an object, like [{ "name": "Ada" }].',
  );
}

function describeStatus(status: number, host: string): LoadError {
  if (status === 401 || status === 403) {
    return {
      message: `${host} asks for a login or an API key (${status}).`,
      fix: `The builder can't send one. Instead, ${PASTE_INSTEAD}.`,
    };
  }
  if (status === 404 || status === 410) {
    return {
      message: `${host} has nothing at this address (${status}).`,
      fix: "Check the part after the domain for typos.",
    };
  }
  if (status === 429) {
    return {
      message: `${host} is getting too many requests (429).`,
      fix: "Wait a minute, then load it again.",
    };
  }
  if (status >= 500) {
    return {
      message: `${host} has a problem on its side (${status}).`,
      fix: `Try again later, or ${PASTE_INSTEAD}.`,
    };
  }
  return {
    message: `${host} refused the request (${status}).`,
    fix: "Check the address and any parameters in it.",
  };
}
