import { resetStore } from "@/lib/store";

export async function POST() {
  try {
    resetStore();
    return Response.json({ success: true, message: "Store reset successfully" }, { status: 200 });
  } catch (error) {
    console.error("Reset store error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
// Handle options or other methods if needed
export async function GET() {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
