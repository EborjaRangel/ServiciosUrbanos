import { jwtVerify, SignJWT } from "jose";

function getSecret() {
  const raw = process.env.JWT_SECRET;
  if (!raw) {
    throw new Error("JWT_SECRET no está definida");
  }
  return new TextEncoder().encode(raw);
}

export async function signAccessToken(userId: string, email: string, rol: string) {
  const secret = getSecret();
  return new SignJWT({ email, rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function verifyAccessToken(token: string) {
  const secret = getSecret();
  const { payload } = await jwtVerify(token, secret);
  return payload;
}
