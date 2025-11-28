/**
 * DIGIVAULT - Storage Encryption Module
 * Handles AES-GCM 256-bit encryption for localStorage
 */

export class StorageEncryption {
  constructor() {
    this.keyName = 'digivault_encryption_key';
    this.key = null;
  }

  async init() {
    const storedKey = localStorage.getItem(this.keyName);
    if (storedKey) {
      const keyData = JSON.parse(storedKey);
      this.key = await crypto.subtle.importKey(
        'jwk',
        keyData,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
    } else {
      this.key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
      const exportedKey = await crypto.subtle.exportKey('jwk', this.key);
      localStorage.setItem(this.keyName, JSON.stringify(exportedKey));
    }
  }

  async encrypt(data) {
    const encoded = new TextEncoder().encode(JSON.stringify(data));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      this.key,
      encoded
    );
    return {
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(encrypted))
    };
  }

  async decrypt(encryptedObj) {
    const iv = new Uint8Array(encryptedObj.iv);
    const data = new Uint8Array(encryptedObj.data);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      this.key,
      data
    );
    const decoded = new TextDecoder().decode(decrypted);
    return JSON.parse(decoded);
  }
}
