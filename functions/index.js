// const functions = require("firebase-functions");
// const next = require("next");

// const dev = false;
// const app = next({
//   dev,
//   conf: {
//     distDir: ".next",
//   },
// });

// const handle = app.getRequestHandler();

// exports.nextApp = functions.https.onRequest(async (req, res) => {
//   try {
//     await app.prepare();
//     return handle(req, res);
//   } catch (err) {
//     console.error("Next.js server error:", err);
//     res.status(500).send("Internal Server Error");
//   }
// }); 
import * as functions from "firebase-functions";
import next from "next";

const app = next({ dev: false });
const handle = app.getRequestHandler();

export const nextApp = functions.https.onRequest(async (req, res) => {
  await app.prepare();
  return handle(req, res);
});