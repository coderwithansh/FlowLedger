
import { db } from "../prisma/db";
import { logActivity } from "./activity.service";
import { createNotification } from "./notification.service";

export class CommentError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "CommentError";
  }
}

// Verify task and workspace membership
async function getTaskAccess(
  userId: string,
  taskId: string
) {
  const task = await db.orm.public.Task
    .where({ id: taskId })
    .first();

  if (!task) {
    throw new CommentError("Task not found.", 404);
  }

  const project = await db.orm.public.Project
    .where({ id: task.projectId })
    .first();

  if (!project) {
    throw new CommentError("Project not found.", 404);
  }

  const membership = await db.orm.public.WorkspaceMember
    .where({
      userId,
      workspaceId: project.workspaceId,
    })
    .first();

  if (!membership) {
    throw new CommentError(
      "You do not have access to this task.",
      404
    );
  }

  return { task, project, membership };
}


// Create comment
export async function createComment(
  userId: string,
  data: {
    content: string;
    taskId: string;
  }
) {
  const { task, project } = await getTaskAccess(
    userId,
    data.taskId
  );

  // Get previous commenters before creating the new comment
  const previousComments = await db.orm.public.Comment
    .where({ taskId: data.taskId })
    .all();

  const comment = await db.orm.public.Comment.create({
    content: data.content,
    taskId: data.taskId,
    authorId: userId,
  });

  await logActivity({
    action: "COMMENT_CREATED",
    entityType: "COMMENT",
    entityId: comment.id,
    description: "Added a comment to a task",
    actorId: userId,
    workspaceId: project.workspaceId,
  });

  // Collect notification recipients without duplicates
  const recipientIds = new Set<string>();

  if (task.assigneeId) {
    recipientIds.add(task.assigneeId);
  }

  recipientIds.add(task.createdById);

  for (const previousComment of previousComments) {
    recipientIds.add(previousComment.authorId);
  }

  // Never notify the person who created the comment
  recipientIds.delete(userId);

  // Get the comment author's name
  const actor = await db.orm.public.User
    .where({ id: userId })
    .first();

  // Send notifications
  try {
    await Promise.all(
      Array.from(recipientIds).map((recipientId) =>
        createNotification({
          recipientId,
          actorId: userId,
          workspaceId: project.workspaceId,
          title: "New comment on task",
          message: `${actor?.name ?? "A workspace member"} commented on "${task.title}".`,
          type: "COMMENT_CREATED",
          entityType: "TASK",
          entityId: task.id,
        })
      )
    );
  } catch (error) {
    // A notification failure should not undo the saved comment
    console.error("Comment notification error:", error);
  }

  return comment;
}

// Get comments
export async function getCommentsByTask(
  userId: string,
  taskId: string
) {
  await getTaskAccess(userId, taskId);

  return await db.orm.public.Comment
    .where({ taskId })
    .all();
}

// Get single comment
export async function getCommentById(
  userId: string,
  commentId: string
) {
  const comment = await db.orm.public.Comment
    .where({ id: commentId })
    .first();

  if (!comment) {
    throw new CommentError("Comment not found.", 404);
  }

  await getTaskAccess(userId, comment.taskId);

  return comment;
}

// Update own comment
export async function updateComment(
  userId: string,
  commentId: string,
  content: string
) {
  const comment = await getCommentById(
    userId,
    commentId
  );

  if (comment.authorId !== userId) {
    throw new CommentError(
      "You can only update your own comments.",
      403
    );
  }

  const { project } = await getTaskAccess(
    userId,
    comment.taskId
  );

  const updatedComment = await db.orm.public.Comment
    .where({ id: commentId })
    .updateFirst({ content });

  if (!updatedComment) {
    throw new CommentError("Comment not found.", 404);
  }

  await logActivity({
    action: "COMMENT_UPDATED",
    entityType: "COMMENT",
    entityId: commentId,
    description: "Updated a task comment",
    actorId: userId,
    workspaceId: project.workspaceId,
  });

  return updatedComment;
}

// Delete own comment
export async function deleteComment(
  userId: string,
  commentId: string
) {
  const comment = await getCommentById(
    userId,
    commentId
  );

  if (comment.authorId !== userId) {
    throw new CommentError(
      "You can only delete your own comments.",
      403
    );
  }

  const { project } = await getTaskAccess(
    userId,
    comment.taskId
  );

  await db.orm.public.Comment
    .where({ id: commentId })
    .deleteFirst();

  await logActivity({
    action: "COMMENT_DELETED",
    entityType: "COMMENT",
    entityId: commentId,
    description: "Deleted a task comment",
    actorId: userId,
    workspaceId: project.workspaceId,
  });

  return {
    id: commentId,
    message: "Comment deleted successfully.",
  };
}
