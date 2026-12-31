import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "cuccuc_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type SessionPayload = {
  userId: number;
  /** Dấu vân tay của password_hash: đổi mật khẩu thì các phiên cũ hết hiệu lực. */
  passwordTag: string;
};

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Thiếu biến môi trường SESSION_SECRET (tối thiểu 32 ký tự).");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ tag: payload.passwordTag })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(payload.userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function readSession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const key = secretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || typeof payload.tag !== "string") return null;
    return { userId, passwordTag: payload.tag };
  } catch {
    return null;
  }
}
