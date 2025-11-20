"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [videos, setVideos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadVideos() {
    const res = await fetch("/api/list");
    const data = await res.json();
    setVideos(data.files);
  }

  useEffect(() => {
    loadVideos();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    setLoading(true);
    setMessage("Uploading & compressing...");

    try {
      const fd = new FormData();
      fd.append("video", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }
      setMessage("Done! Refreshing video list...");
      await loadVideos(); // Wait for videos to load before clearing message
      setMessage("Upload successful!");
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">🎥 Video Compressor</h1>

      <form
        onSubmit={handleUpload}
        className="flex items-center gap-4 mb-6"
      >
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Processing..." : "Upload"}
        </button>
      </form>

      {message && <p className="mb-4 text-gray-700">{message}</p>}

      <h2 className="text-xl font-semibold mb-4">Your Videos</h2>

      <div className="space-y-6">
        {videos.map((v) => (
          <div
            key={v}
            className="border p-4 rounded-lg shadow-sm bg-white"
          >
            <p className="font-medium mb-2">{v}</p>
            <video
              controls
              src={`/uploads/${v}`}
              className="w-full rounded-md"
            />
            <a
              href={`/uploads/${v}`}
              download // This attribute tells the browser to download the file
              className="inline-block mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Download
            </a>
          </div>
        ))}

        {videos.length === 0 && (
          <p className="text-gray-500">No videos uploaded yet.</p>
        )}
      </div>
    </div>
  );
}
