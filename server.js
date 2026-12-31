const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

let queue = [];
let history = [];

app.post("/send", (req, res) => {
  if (req.body && req.body.code) {
    const entry = {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString(),
      code: String(req.body.code)
    };
    queue.push(entry);
    history.unshift(entry);
    if (history.length > 20) history.pop();
  }
  res.json({ ok: true, queued: queue.length });
});

app.get("/poll", (req, res) => {
  const batch = [...queue];
  queue = [];
  res.json(batch);
});

app.get("/logs", (req, res) => {
  res.json(history);
});

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>TurboWarp -> Roblox Queue</title></head>
    <body style="font-family: sans-serif; padding: 20px;">
      <h2>Recent Scripts Sent from TurboWarp</h2>
      <pre id="log">Loading...</pre>
      <script>
        setInterval(async () => {
          const res = await fetch("/logs");
          const data = await res.json();
          document.getElementById("log").textContent = data.length
            ? data.map(d => "[" + d.time + "]\\n" + d.code).join("\\n\\n---\\n\\n")
            : "Waiting for TurboWarp data...";
        }, 1500);
      </script>
    </body>
    </html>
  `);
});

app.listen(process.env.PORT || 3000, () => console.log("lets gooo if you see this its working!!!!!!!!"));
