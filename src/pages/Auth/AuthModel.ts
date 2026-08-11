import type { User } from "firebase/auth";
import { loginUser, registerUser } from "../../services/authService";

function assertValid(email: string, password: string) {
  if (!email.trim() || !password) {
    throw new Error("Email and password are required.");
  }
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
}

export async function register(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  assertValid(cleanEmail, password);
  return registerUser(cleanEmail, password);
}

export async function login(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  assertValid(cleanEmail, password);
  return loginUser(cleanEmail, password);
}
