const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors()); // Allows TurboWarp to send POST requests
app.use(express.json());

let queue = [];      // Pending scripts waiting for Roblox
let history = [];    // Recent logs displayed on the webpage

// 1. TurboWarp sends multi-line script text here
app.post("/send", (req, res) => {
  if (req.body && req.body.code) {
    const entry = {
      id: Date.now() + Math.random(),
      timestamp: Date.now(),
      time: new Date().toLocaleTimeString(),
      code: String(req.body.code)
    };
    queue.push(entry);
    history.unshift(entry);
    if (history.length > 20) history.pop();
  }
  res.json({ ok: true, queued: queue.length });
});

// 2. Roblox polls this endpoint (ignores items older than 10 seconds)
app.get("/poll", (req, res) => {
  const now = Date.now();
  const fresh = queue.filter(item => now - item.timestamp < 10000);
  queue = []; // Clear queue after Roblox reads it
  res.json(fresh);
});

// 3. Serves recent logs as JSON for the webpage
app.get("/logs", (req, res) => {
  res.json(history);
});

// 4. Live webpage at your root URL (/)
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

app.listen(process.env.PORT || 3000, () => {
  console.log("lets gooo if you see this its working!!!!!!!!!");
});
