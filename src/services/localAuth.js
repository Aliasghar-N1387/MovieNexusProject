const USERS_KEY = "movienexus:users:v1";
const SESSION_KEY = "movienexus:session:v1";

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};

const hashPassword = async (password, salt) => {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const saltBytes = new Uint8Array(
    salt.match(/.{2}/g).map((byte) => parseInt(byte, 16)),
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 310000,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

const createSalt = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export const registerLocalUser = async ({ name, email, password }) => {
  const users = readUsers();
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    username: "",
    email: normalizedEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
    avatar: "",
  };

  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username || "",
    createdAt: user.createdAt,
    avatar: user.avatar || "",
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

  return safeUser;
};

export const loginLocalUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = readUsers().find((u) => u.email === normalizedEmail);

  if (!user) {
    throw new Error("Email or password is incorrect.");
  }

  const passwordHash = await hashPassword(password, user.salt);

  if (passwordHash !== user.passwordHash) {
    throw new Error("Email or password is incorrect.");
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    username: user.username || "",
    email: user.email,
    createdAt: user.createdAt,
    avatar: user.avatar || "",
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

  return safeUser;
};

export const readLocalSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
};

export const clearLocalSession = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const updateLocalUser = ({ id, name, username, avatar }) => {
  const users = readUsers();

  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    throw new Error("User account not found.");
  }

  const normalizedName = name.trim();
  const normalizedUsername = username.trim().replace(/^@/, "").toLowerCase();

  if (!normalizedName) {
    throw new Error("Name cannot be empty.");
  }

  if (!/^[a-z0-9._]{3,20}$/.test(normalizedUsername)) {
    throw new Error(
      "Username must be 3–20 characters and contain only letters, numbers, dots or underscores.",
    );
  }

  const usernameTaken = users.some(
    (user) =>
      user.id !== id && user.username?.toLowerCase() === normalizedUsername,
  );

  if (usernameTaken) {
    throw new Error("This username is already taken.");
  }

  const updatedUser = {
    ...users[userIndex],
    name: normalizedName,
    username: normalizedUsername,
    avatar: avatar ?? users[userIndex].avatar ?? "",
  };

  users[userIndex] = updatedUser;

  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const safeUser = {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    username: updatedUser.username,
    createdAt: updatedUser.createdAt,
    avatar: updatedUser.avatar,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

  return safeUser;
};
