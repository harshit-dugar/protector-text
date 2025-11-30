import bcrypt from 'bcryptjs';

const enc = new TextEncoder();
const dec = new TextDecoder();

export function buf2b64(b) {
  return btoa(String.fromCharCode(...new Uint8Array(b)));
}
export function b642buf(s) {
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}

export async function deriveKey(password, saltUint8, iterations = 150000) {
  const passKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltUint8, iterations, hash: 'SHA-256' },
    passKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptText(plaintext, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ciphertextBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  return {
    content: buf2b64(ciphertextBuf), // store in Note.content
    iv: buf2b64(iv),
    salt: buf2b64(salt)
  };
}

export async function decryptText({ content, iv, salt }, password) {
  const key = await deriveKey(password, b642buf(salt));
  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b642buf(iv) }, key, b642buf(content));
  return dec.decode(plainBuf);
}

// bcrypt helpers (client-side)
export async function hashPasswordClient(password) {
  // bcryptjs is synchronous but returns quickly for small inputs; choose cost 10
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}