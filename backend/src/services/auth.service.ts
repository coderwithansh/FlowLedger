
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../prisma/db";
import { createNotification } from "./notification.service";

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters.");
  }

  return secret;
}

function generateToken(userId: string): string {
  return jwt.sign({ sub: userId }, getJwtSecret(), {
    expiresIn: "7d",
  });
}

function safeUser(user: {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  const normalizedEmail = data.email.trim().toLowerCase();

  const existingUser = await db.orm.public.User.first({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new AuthError("Email is already registered.", 409);
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await db.orm.public.User.create({
    name: data.name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  // Notify all workspace Owners and Admins about the new registration.
  // Notification failures must not prevent successful registration.
  try {
    const memberships = await db.orm.public.WorkspaceMember.all();

    const administrators = memberships.filter(
      (membership) =>
        membership.role === "OWNER" ||
        membership.role === "ADMIN"
    );

    for (const membership of administrators) {
      try {
        const workspace = await db.orm.public.Workspace
          .where({ id: membership.workspaceId })
          .first();

        if (!workspace) continue;

        await createNotification({
          recipientId: membership.userId,
          actorId: user.id,
          workspaceId: membership.workspaceId,
          title: "New user registered",
          message: `${user.name} (${user.email}) has registered a new FlowLedger account.`,
          type: "USER_REGISTERED",
          entityType: "USER",
          entityId: user.id,
        });
      } catch (error) {
        console.error(
          "Registration notification error:",
          error
        );
      }
    }
  } catch (error) {
    console.error(
      "Failed to retrieve workspace administrators:",
      error
    );
  }

  return {
    user: safeUser(user),
    token: generateToken(user.id),
  };
}

export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const user = await db.orm.public.User.first({
    email: data.email.trim().toLowerCase(),
  });

  if (!user || !user.password) {
    throw new AuthError("Invalid email or password.", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AuthError("Invalid email or password.", 401);
  }

  return {
    user: safeUser(user),
    token: generateToken(user.id),
  };
}

export async function getUserById(userId: string) {
  const user = await db.orm.public.User.first({
    id: userId,
  });

  if (!user) {
    throw new AuthError("User not found.", 404);
  }
  return safeUser(user);
}


export async function updateUserProfile(
  userId: string,
  data: {
    name?: string;
    avatar?: string | null;
  }
) {
  const existingUser = await db.orm.public.User.first({
    id: userId,
  });

  if (!existingUser) {
    throw new AuthError("User not found.", 404);
  }

  const updatedUser = await db.orm.public.User
    .where({ id: userId })
    .updateFirst({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.avatar !== undefined && { avatar: data.avatar }),
    });

  if (!updatedUser) {
    throw new AuthError("Unable to update profile.", 500);
  }

  return safeUser(updatedUser);
}

export async function changeUserPassword(
  userId: string,
  data: {
    currentPassword: string;
    newPassword: string;
  }
) {
  const user = await db.orm.public.User.first({
    id: userId,
  });

  if (!user) {
    throw new AuthError("User not found.", 404);
  }

  if (!user.password) {
    throw new AuthError(
      "Password change is unavailable for this account.",
      400
    );
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    data.currentPassword,
    user.password
  );

  if (!isCurrentPasswordValid) {
    throw new AuthError("Current password is incorrect.", 400);
  }

  const hashedPassword = await bcrypt.hash(
    data.newPassword,
    12
  );

  await db.orm.public.User
    .where({ id: userId })
    .updateFirst({
      password: hashedPassword,
    });

  return {
    message: "Password changed successfully.",
  };
}
