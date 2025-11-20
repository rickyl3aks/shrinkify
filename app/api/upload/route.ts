import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg"; // Import fluent-ffmpeg

export const runtime = "nodejs";

// Define CORS headers for consistency
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Handle preflight OPTIONS requests
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest) {
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const data = await req.formData();
    const file: File | null = data.get("video") as unknown as File;

    if (!file) {
      return NextResponse.json(
        { error: "No video uploaded" },
        { status: 400, headers: corsHeaders }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const originalName = `original-${timestamp}${
      path.extname(file.name) || ".mp4"
    }`;
    const originalPath = path.join(uploadDir, originalName);

    fs.writeFileSync(originalPath, buffer);

    const compressedName = `compressed-${timestamp}.mp4`;
    const compressedPath = path.join(uploadDir, compressedName);

    // --- FFmpeg Compression Logic ---
    const compressionPromise = new Promise<NextResponse>((resolve) => {
      ffmpeg(originalPath)
        .outputOptions([
          "-vcodec",
          "libx264", // Video codec
          "-preset",
          "fast", // Encoding speed preset
          "-crf",
          "28", // Constant Rate Factor (quality, lower is better)
          "-acodec",
          "aac", // Audio codec
          "-b:a",
          "128k", // Audio bitrate
        ])
        .on("end", () => {
          // Clean up the larger original file after compression
          fs.unlinkSync(originalPath);
          resolve(
            NextResponse.json(
              {
                message: "Uploaded & compressed successfully",
                compressed: `/uploads/${compressedName}`,
              },
              { headers: corsHeaders }
            )
          );
        })
        .on("error", (err) => {
          console.error("Compression failed:", err);
          // Clean up the original file even if compression fails
          fs.unlinkSync(originalPath);
          resolve(
            NextResponse.json(
              { error: `Compression failed: ${err.message}` },
              { status: 500, headers: corsHeaders }
            )
          );
        })
        .save(compressedPath);
    });

    return await compressionPromise;
  } catch (error) {
    console.error("Upload failed:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500, headers: corsHeaders }
    );
  }
}
