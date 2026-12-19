import fs from "node:fs";

const source = fs.readFileSync(
  "src/generated/prisma/internal/class.ts",
  "utf8"
);

const match = source.match(/"inlineSchema":\s*("(?:\\.|[^"\\])*")/);

if (!match) {
  throw new Error("Could not find inlineSchema in generated Prisma client.");
}

const schema = JSON.parse(match[1]);

fs.writeFileSync("prisma/schema.prisma", schema, "utf8");

console.log(
  "Schema restored successfully. Total lines:",
  schema.split(/\r?\n/).length
);
