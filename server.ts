import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import https from "https";
import http from "http";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple download endpoint
  app.get("/api/download", async (req, res) => {
    const { url, format } = req.query;

    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "Missing or invalid URL" });
    }

    const fmt = format === "mp3" ? "mp3" : "mp4";
    console.log(`Starting download for ${url} in ${fmt} format`);

    try {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        console.log("Is YouTube URL");
        
        const loaderFormat = fmt === "mp3" ? "mp3" : "1080";
        const apiUrl = `https://loader.to/ajax/download.php?format=${loaderFormat}&url=${encodeURIComponent(url)}`;
        
        const initRes = await fetch(apiUrl);
        if (!initRes.ok) throw new Error("Failed to initialize download");
        const initData = await initRes.json();
        
        if (!initData.success) throw new Error("API returned failure");
        
        const progressUrl = initData.progress_url || `https://lto2.affadaffa.com/api/progress?id=${initData.id}`;
        
        // Return progress URL for the client to poll
        return res.json({ progressUrl, isAsync: true });
        
      } else {
        console.log("Is direct URL");
        // Direct URL fetch
        const client = url.startsWith("https") ? https : http;
        client.get(url, (stream) => {
          res.header("Content-Disposition", `attachment; filename="download.${fmt}"`);
          stream.pipe(res);
        }).on("error", (err) => {
          console.error(err);
          if (!res.headersSent) {
            res.status(500).json({ error: "Failed to download direct URL" });
          }
        });
      }
    } catch (error: any) {
      console.error(error);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || "Failed to process URL" });
      }
    }
  });

  // Metadata endpoint
  app.get("/api/metadata", async (req, res) => {
    const { url } = req.query;
    if (typeof url !== "string") {
      return res.status(400).json({ error: "Invalid URL" });
    }

    try {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        const apiUrl = `https://loader.to/ajax/download.php?format=1080&url=${encodeURIComponent(url)}`;
        const initRes = await fetch(apiUrl);
        if (!initRes.ok) throw new Error("Failed to fetch metadata");
        const initData = await initRes.json();
        
        res.json({
          title: initData.title || "YouTube Video",
          duration: "Unknown",
          thumbnail: initData.info?.image || "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80",
          size: "Varies depending on quality",
        });
      } else {
        res.json({
          title: "Direct Media File",
          duration: "Unknown",
          thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80",
          size: "Unknown",
        });
      }
    } catch (e: any) {
      console.error("Metadata error:", e.message);
      res.status(500).json({ error: "Failed to fetch metadata. Please ensure it is a valid URL." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
