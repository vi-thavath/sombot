// Test helper. stdin: {"letter", "question", "answer", "theme"} -> stdout: the sealed letter JSON.
// Or {"open": sealed, "answer"} -> stdout: the opened letter, or null.
import { sealLetter, openLetter } from "../site/js/crypto.js";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const req = JSON.parse(input);
const out = req.open
  ? await openLetter(req.open, req.answer)
  : await sealLetter(req.letter, req.question, req.answer, req.theme);
process.stdout.write(JSON.stringify(out));
