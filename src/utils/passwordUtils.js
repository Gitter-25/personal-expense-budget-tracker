import * as Crypto from "expo-crypto";
import { pbkdf2Async } from "@noble/hashes/pbkdf2";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils";

const ITERATIONS = 600000;

// Derive a password hash using a unique salt and repeated hashing.
async function derive(password, salt, iterations) {
  return bytesToHex(await pbkdf2Async(sha256, password, hexToBytes(salt), {
    c: iterations, dkLen: 32,
  }));
}

export async function createPassword(password) {
  if (__DEV__) console.log("[Signup] Generating salt");
  const salt = bytesToHex(await Crypto.getRandomBytesAsync(16));
  // Temporary development benchmark using dummy credentials only.
  if (__DEV__) {
    const testSalt = "00000000000000000000000000000000";
    for (const count of [1000, 10000]) {
      console.log("[Benchmark] Starting", count, "iterations");
      const start = Date.now();
      await derive("benchmark-only", testSalt, count);
      console.log("[Benchmark]", count, "iterations:", Date.now() - start, "ms");
    }
  }
  if (__DEV__) console.log("[Signup] Hashing password");
  const started = Date.now();
  const passwordHash = await derive(password, salt, ITERATIONS);
  if (__DEV__) console.log("[Signup] Hash complete in", Date.now() - started, "ms");
  return { salt, iterations: ITERATIONS, passwordHash };
}

export async function verifyPassword(password, stored) {
  const hash = await derive(password, stored.salt, stored.iterations);
  if (hash.length !== stored.passwordHash.length) return false;
  let difference = 0;
  for (let i = 0; i < hash.length; i++) {
    difference |= hash.charCodeAt(i) ^ stored.passwordHash.charCodeAt(i);
  }
  return difference === 0;
}
