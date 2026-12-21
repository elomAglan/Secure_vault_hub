/** Fabrique un JWT non signé (suffisant pour proxy.ts qui ne lit que "exp"). */
export const makeJwt = (payload: Record<string, unknown>) => {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url")
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`
}

export const inSeconds = (seconds: number) => Math.floor(Date.now() / 1000) + seconds
