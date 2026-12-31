// Test helper. stdin: a list of jobs, run in order; stdout: the list of results.
// {"seal": reply, "id", "answer"} -> the code that follows #r= in a reply link.
// {"open": code, "id", "answer"} -> the opened reply, or null.
import { sealReply, openReply } from "../site/js/replylink.js";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const out = [];
for (const job of JSON.parse(input)) {
  out.push(job.seal ? await sealReply(job.seal, job.id, job.answer) : await openReply(job.open, job.id, job.answer));
}
process.stdout.write(JSON.stringify(out));
