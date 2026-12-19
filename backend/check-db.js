
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGO_URI;

console.log("URI exists:", Boolean(uri));
console.log("URI length:", uri?.length);
console.log("Starts correctly:", uri?.startsWith("mongodb+srv://"));
console.log("Contains angle brackets:", /[<>]/.test(uri || ""));
console.log("Contains spaces:", /\s/.test(uri || ""));
console.log("Contains quotes:", /['"]/.test(uri || ""));
console.log("Contains port 5000:", uri?.includes(":5000"));
console.log("Ends with whitespace:", /\s$/.test(uri || ""));
console.log("URI structure:", uri?.replace(/\/\/([^:]+):([^@]+)@/, "//$1:HIDDEN@"));

try {
  const parsed = new URL(uri);
  console.log("Hostname:", parsed.hostname);
  console.log("URL is valid");
} catch (error) {
  console.log("URL parsing failed:", error.message);
}
