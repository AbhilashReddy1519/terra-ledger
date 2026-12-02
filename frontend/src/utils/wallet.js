/**
 * utils/wallet.js
 *
 * Browser EIP-191 signing helpers using ethers.js v6.
 * Supports:
 *  1. Browser wallet (MetaMask / EIP-1193 window.ethereum)
 *  2. Local dev private key / random dev wallet (for testing without MetaMask)
 */

import { BrowserProvider, Wallet } from 'ethers';

export function hasBrowserWallet() {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}

/**
 * Connect to MetaMask / EIP-1193 wallet and sign a plain-text message (EIP-191).
 * @param {string} message
 * @returns {Promise<{ address: string, signature: string }>}
 */
export async function signWithBrowserWallet(message) {
  if (!hasBrowserWallet()) {
    throw new Error('No browser wallet (MetaMask) detected. Use a local dev wallet key instead.');
  }
  const provider = new BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const address = (await signer.getAddress()).toLowerCase();
  const signature = await signer.signMessage(message);
  return { address, signature };
}

/**
 * Sign a message using a local secp256k1 private key (for local/Hardhat dev testing).
 * Never persisted to backend; signing happens strictly in browser memory.
 * @param {string} privateKeyHex
 * @param {string} message
 * @returns {Promise<{ address: string, signature: string }>}
 */
export async function signWithPrivateKey(privateKeyHex, message) {
  const normalized = privateKeyHex.trim().startsWith('0x')
    ? privateKeyHex.trim()
    : `0x${privateKeyHex.trim()}`;
  const wallet = new Wallet(normalized);
  const signature = await wallet.signMessage(message);
  return { address: wallet.address.toLowerCase(), signature };
}

/**
 * Generate a fresh random secp256k1 dev wallet in browser memory.
 */
export function createRandomDevWallet() {
  const wallet = Wallet.createRandom();
  return {
    address: wallet.address.toLowerCase(),
    privateKey: wallet.privateKey,
  };
}
