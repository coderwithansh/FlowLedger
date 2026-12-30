import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../prisma/db";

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
    // console.log("ORM collections:", Object.keys(db.orm));

  const existingUser = await db.orm.public.User.first({
    email: data.email,
  });

  if (existingUser) {
    throw new AuthError("Email is already registered.", 409);
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await db.orm.public.User.create({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });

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
    email: data.email,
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