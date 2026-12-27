const str = (value: string) => JSON.stringify(value);

/** `json` + ["data", "my items"] → `json.data["my items"]`. */
export function renderAccess(root: string, keys: string[], { optional = false } = {}): string {
  return keys.reduce((code, key, index) => {
    const chain = optional && index > 0 ? "?." : "";
    return /^[A-Za-z_$][\w$]*$/.test(key)
      ? `${code}${chain || "."}${key}`
      : `${code}${chain}[${str(key)}]`;
  }, root);
}
