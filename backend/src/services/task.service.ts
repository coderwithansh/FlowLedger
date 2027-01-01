
import { db } from "../prisma/db";
import { logActivity } from "./activity.service";
import { createNotification } from "./notification.service";

export class TaskError extends Error {
    constructor(
        message: string,
        public statusCode: number
    ) {
        super(message);
        this.name = "TaskError";
    }
}

// Check workspace membership
async function getMembership(
    userId: string,
    workspaceId: string
) {
    const membership = await db.orm.public.WorkspaceMember
        .where({ userId, workspaceId })
        .first();

    if (!membership) {
        throw new TaskError(
            "Workspace not found or you do not have access.",
            404
        );
    }

    return membership;
}

// Check project access
async function getProjectAccess(
    userId: string,
    projectId: string
) {
    const project = await db.orm.public.Project
        .where({ id: projectId })
        .first();

    if (!project) {
        throw new TaskError("Project not found.", 404);
    }

    const membership = await getMembership(
        userId,
        project.workspaceId
    );

    return { project, membership };
}

// Check assignee belongs to same workspace
async function validateAssignee(
    assigneeId: string | null | undefined,
    workspaceId: string
) {
    if (!assigneeId) return;

    const membership = await db.orm.public.WorkspaceMember
        .where({
            userId: assigneeId,
            workspaceId,
        })
        .first();

    if (!membership) {
        throw new TaskError(
            "Assignee must be a member of this workspace.",
            400
        );
    }
}

// Create task
export async function createTask(
    userId: string,
    data: {
        title: string;
        description?: string;
        status?: string;
        priority?: string;
        dueDate?: Date | null;
        projectId: string;
        assigneeId?: string | null;
    }
) {
    const { project, membership } = await getProjectAccess(
        userId,
        data.projectId
    );

    if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
        throw new TaskError(
            "You do not have permission to create tasks.",
            403
        );
    }

    await validateAssignee(
        data.assigneeId,
        project.workspaceId
    );

    const task = await db.orm.public.Task.create({
        title: data.title,
        description: data.description ?? null,
        status: data.status ?? "TODO",
        priority: data.priority ?? "MEDIUM",
        dueDate: data.dueDate ?? null,
        projectId: data.projectId,
        assigneeId: data.assigneeId ?? null,
        createdById: userId,
    });

    await logActivity({
        action: "TASK_CREATED",
        entityType: "TASK",
        entityId: task.id,
        description: `Created task "${task.title}"`,
        actorId: userId,
        workspaceId: project.workspaceId,
    });

    return task;
}

// Get all tasks of a project
export async function getTasksByProject(
    userId: string,
    projectId: string
) {
    await getProjectAccess(userId, projectId);

    return await db.orm.public.Task
        .where({ projectId })
        .all();
}

// Get single task
export async function getTaskById(
    userId: string,
    taskId: string
) {
    const task = await db.orm.public.Task
        .where({ id: taskId })
        .first();

    if (!task) {
        throw new TaskError("Task not found.", 404);
    }

    const { membership } = await getProjectAccess(
        userId,
        task.projectId
    );

    return { task, membership };
}

// Update task
export async function updateTask(
    userId: string,
    taskId: string,
    data: {
        title?: string;
        description?: string | null;
        status?: string;
        priority?: string;
        dueDate?: Date | null;
        assigneeId?: string | null;
    }
) {
    const { task, membership } = await getTaskById(
        userId,
        taskId
    );

    const isManager = [
        "OWNER",
        "ADMIN",
        "MANAGER",
    ].includes(membership.role);

    const isAssignedMember = task.assigneeId === userId;

    if (!isManager && !isAssignedMember) {
        throw new TaskError(
            "You do not have permission to update this task.",
            403
        );
    }

    // Only managers can change task assignment
    if (!isManager && data.assigneeId !== undefined) {
        throw new TaskError(
            "Only workspace managers can change task assignments.",
            403
        );
    }

    const project = await db.orm.public.Project
        .where({ id: task.projectId })
        .first();

    if (!project) {
        throw new TaskError("Project not found.", 404);
    }

    await validateAssignee(
        data.assigneeId,
        project.workspaceId
    );

    const updatedTask = await db.orm.public.Task
        .where({ id: taskId })
        .updateFirst(data);

    if (!updatedTask) {
        throw new TaskError("Task not found.", 404);
    }

    await logActivity({
        action: "TASK_UPDATED",
        entityType: "TASK",
        entityId: taskId,
        description: `Updated task "${updatedTask.title}"`,
        actorId: userId,
        workspaceId: project.workspaceId,
    });

    return updatedTask;
}

// // Assign task
// export async function assignTask(
//     userId: string,
//     taskId: string,
//     assigneeId: string | null
// ) {
//     const { task, membership } = await getTaskById(
//         userId,
//         taskId
//     );

//     if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
//         throw new TaskError(
//             "Only workspace managers can assign tasks.",
//             403
//         );
//     }

//     const project = await db.orm.public.Project
//         .where({ id: task.projectId })
//         .first();

//     if (!project) {
//         throw new TaskError("Project not found.", 404);
//     }

//     await validateAssignee(
//         assigneeId,
//         project.workspaceId
//     );

//     const updatedTask = await db.orm.public.Task
//         .where({ id: taskId })
//         .updateFirst({ assigneeId });

//     if (!updatedTask) {
//         throw new TaskError("Task not found.", 404);
//     }

//     await logActivity({
//         action: assigneeId
//             ? "TASK_ASSIGNED"
//             : "TASK_UNASSIGNED",
//         entityType: "TASK",
//         entityId: taskId,
//         description: assigneeId
//             ? `Assigned task "${task.title}" to a workspace member`
//             : `Unassigned task "${task.title}"`,
//         actorId: userId,
//         workspaceId: project.workspaceId,
//     });

//     return updatedTask;
// }

// Delete task
export async function deleteTask(
    userId: string,
    taskId: string
) {
    const { task, membership } = await getTaskById(
        userId,
        taskId
    );

    if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
        throw new TaskError(
            "Only workspace managers can delete tasks.",
            403
        );
    }

    const project = await db.orm.public.Project
        .where({ id: task.projectId })
        .first();

    if (!project) {
        throw new TaskError("Project not found.", 404);
    }

    await db.orm.public.Task
        .where({ id: taskId })
        .deleteFirst();

    await logActivity({
        action: "TASK_DELETED",
        entityType: "TASK",
        entityId: taskId,
        description: `Deleted task "${task.title}"`,
        actorId: userId,
        workspaceId: project.workspaceId,
    });

    return {
        id: task.id,
        message: "Task deleted successfully.",
    };
}

// Assign task
export async function assignTask(
    userId: string,
    taskId: string,
    assigneeId: string | null
) {
    const { task, membership } = await getTaskById(
        userId,
        taskId
    );

    if (!["OWNER", "ADMIN", "MANAGER"].includes(membership.role)) {
        throw new TaskError(
            "Only workspace managers can assign tasks.",
            403
        );
    }

    const project = await db.orm.public.Project
        .where({ id: task.projectId })
        .first();

    if (!project) {
        throw new TaskError("Project not found.", 404);
    }

    await validateAssignee(
        assigneeId,
        project.workspaceId
    );

    const updatedTask = await db.orm.public.Task
        .where({ id: taskId })
        .updateFirst({ assigneeId });

    if (!updatedTask) {
        throw new TaskError("Task not found.", 404);
    }

    await logActivity({
        action: assigneeId
            ? "TASK_ASSIGNED"
            : "TASK_UNASSIGNED",
        entityType: "TASK",
        entityId: taskId,
        description: assigneeId
            ? `Assigned task "${task.title}" to a workspace member`
            : `Unassigned task "${task.title}"`,
        actorId: userId,
        workspaceId: project.workspaceId,
    });

    // Notify the newly assigned user
    if (assigneeId && assigneeId !== task.assigneeId) {
        const actor = await db.orm.public.User
            .where({ id: userId })
            .first();

        await createNotification({
            recipientId: assigneeId,
            actorId: userId,
            workspaceId: project.workspaceId,
            title: "New task assigned",
            message: `${actor?.name ?? "A workspace member"} assigned you the task "${task.title}".`,
            type: "TASK_ASSIGNED",
            entityType: "TASK",
            entityId: taskId,
        });
    }

    return updatedTask;
}

