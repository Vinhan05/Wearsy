import fs from "fs";
import path from "path";
import { SafeUser } from "./auth-schema";
import { hashPassword } from "./security";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// In-memory cache
let inMemoryUsers: StoredUser[] = [];
let initialized = false;

async function ensureInitialized() {
  if (initialized) return;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, "utf-8");
      inMemoryUsers = JSON.parse(raw);
    } else {
      // Khởi tạo tài khoản demo mặc định với mật khẩu được hash bcrypt (12 rounds)
      const demoHash = await hashPassword("Wearsy2025@");
      const adminHash = await hashPassword("Admin2025@");

      inMemoryUsers = [
        {
          id: "usr_demo_000000001",
          name: "Võ Thế Dân",
          email: "demo@wearsy.app",
          passwordHash: demoHash,
          role: "USER",
          createdAt: new Date().toISOString(),
        },
        {
          id: "usr_admin_000000002",
          name: "Quản trị viên WEARSY",
          email: "admin@wearsy.app",
          passwordHash: adminHash,
          role: "ADMIN",
          createdAt: new Date().toISOString(),
        },
      ];
      fs.writeFileSync(USERS_FILE, JSON.stringify(inMemoryUsers, null, 2), "utf-8");
    }
  } catch (err) {
    // Fallback in-memory nếu môi trường không cho phép ghi đĩa
    if (inMemoryUsers.length === 0) {
      const demoHash = await hashPassword("Wearsy2025@");
      inMemoryUsers = [
        {
          id: "usr_demo_000000001",
          name: "Võ Thế Dân",
          email: "demo@wearsy.app",
          passwordHash: demoHash,
          role: "USER",
          createdAt: new Date().toISOString(),
        },
      ];
    }
  }

  initialized = true;
}

function persistUsers() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(inMemoryUsers, null, 2), "utf-8");
  } catch {
    // Bỏ qua lỗi ghi file, duy trì in-memory cache
  }
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  await ensureInitialized();
  const cleanEmail = email.toLowerCase().trim();
  const user = inMemoryUsers.find((u) => u.email.toLowerCase() === cleanEmail);
  return user || null;
}

export async function createUser(data: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<SafeUser> {
  await ensureInitialized();

  const cleanEmail = data.email.toLowerCase().trim();
  const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  const newUser: StoredUser = {
    id,
    name: data.name.trim(),
    email: cleanEmail,
    passwordHash: data.passwordHash,
    role: "USER",
    createdAt: new Date().toISOString(),
  };

  inMemoryUsers.push(newUser);
  persistUsers();

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    createdAt: newUser.createdAt,
  };
}

export function toSafeUser(user: StoredUser): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}
