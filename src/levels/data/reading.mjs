// Every grade of the checked reading passages, in one chunk (see ../load.mjs).
const files = import.meta.glob("../../../content/levels/reading/grade-*.json", { eager: true, import: "default" });
export default Object.keys(files).sort().map((name) => files[name]);
