// Every grade of the Spanish reading passages, in one chunk (see ../load.mjs).
const files = import.meta.glob("../../../content/levels/es/reading/grade-*.json", { eager: true, import: "default" });
export default Object.keys(files).sort().map((name) => files[name]);
