// Files exist for this tab only. The exercise cannot reach local disk.
const files = new Map();
export const resolve = (...parts) => parts.join("/").replace(/\/\.\//g, "/"),
  join = resolve,
  dirname = path => String(path).split("/").slice(0, -1).join("/"),
  basename = path => String(path).split("/").pop(),
  fileURLToPath = String;
export const readFile = async path => {
  const value = files.get(String(path));
  if (value === undefined && String(path).endsWith(".json")) return "[]";
  if (value === undefined) throw new Error("File not found in this lab");
  return value;
};
export const writeFile = async (path, value) => {
  files.set(String(path), String(value));
};
export const unlink = async path => {
  files.delete(String(path));
};
export const rename = async (from, to) => {
  await writeFile(to, await readFile(from));
  await unlink(from);
};
export const readdir = async () => [...files.keys()];
export const rm = unlink,
  mkdir = async () => {},
  mkdirSync = () => {};
export const promises = { readFile, writeFile, unlink, rename, readdir, mkdir, rm };
export default { resolve, join, dirname, basename, promises };
