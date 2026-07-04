import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getTaskById, updateTask, deleteTask } from "@/lib/store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const task = getTaskById(id);
    if (!task) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    return Response.json({ data: task }, { status: 200 });
  } catch (error) {
    console.error("GET task detail error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Validation: if title is updated, it must be at least 3 chars
    if (body.title !== undefined && (typeof body.title !== "string" || body.title.trim().length < 3)) {
      return Response.json({ error: "Title must be at least 3 characters long" }, { status: 400 });
    }

    const updated = updateTask(id, {
      title: body.title,
      description: body.description,
      priority: body.priority,
      status: body.status,
      dueDate: body.dueDate,
    });

    if (!updated) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    return Response.json({ data: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT task error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const success = deleteTask(id);
    if (!success) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE task error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
