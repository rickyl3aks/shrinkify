import fs from "fs";
import path from "path";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  // Await params here
  const { filename } = await params;
  
  const filePath = path.join(process.cwd(), "uploads", filename);
  
  if (!fs.existsSync(filePath)) {
    return new Response("Not found", { status: 404 });
  }
  
  const fileBuffer = fs.readFileSync(filePath);
  
  return new Response(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "video/mp4",
    },
  });
}