import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// Define CORS headers for consistency
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Handle preflight OPTIONS requests
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

// Handles GET requests to list video files
export async function GET(req: NextRequest) {
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // If the directory doesn't exist, return an empty array
    if (!fs.existsSync(uploadDir)) {
      return NextResponse.json({ files: [] }, { headers: corsHeaders });
    }

    const files = fs.readdirSync(uploadDir);

    // Sort files by name descending to show the newest first
    const sortedFiles = files.sort().reverse();

    return NextResponse.json({ files: sortedFiles }, { headers: corsHeaders });
  } catch (error) {
    console.error("Failed to list files:", error);
    return NextResponse.json({ error: "Failed to list files" }, { status: 500, headers: corsHeaders });
  }
}