import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { searchTasks, createTask } from "@/lib/store";
import { TaskStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const status = (searchParams.get("status") as TaskStatus) || undefined;

    const tasks = searchTasks(search, status);
    return Response.json({ data: tasks }, { status: 200 });
  } catch (error) {
    console.error("GET tasks error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    if (!body.title || typeof body.title !== "string" || body.title.trim().length < 3) {
      return Response.json({ error: "Title is required and must be at least 3 characters long" }, { status: 400 });
    }

    const newTask = createTask({
      title: body.title,
      description: body.description || "",
      priority: body.priority || "medium",
      dueDate: body.dueDate,
    });

    return Response.json({ data: newTask }, { status: 201 });
  } catch (error) {
    console.error("POST task error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
