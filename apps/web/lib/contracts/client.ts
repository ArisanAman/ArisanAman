import { createPublicClient, createWalletClient, http, type Chain } from "viem";
import { sepolia } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const mantleSepolia: Chain = {
  id: 5003,
  name: "Mantle Sepolia",
  nativeCurrency: { name: "Mantle", symbol: "MNT", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.sepolia.mantle.xyz"] },
  },
  blockExplorers: {
    default: { name: "Mantlescan", url: "https://sepolia.mantlescan.xyz" },
  },
  testnet: true,
};

const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 31337);

export const chain: Chain = chainId === 5003
  ? {
      ...mantleSepolia,
      rpcUrls: {
        default: {
          http: [process.env.NEXT_PUBLIC_RPC_URL || "https://rpc.sepolia.mantle.xyz"],
        },
      },
    }
  : chainId === 11155111
  ? {
      ...sepolia,
      rpcUrls: {
        default: {
          http: [process.env.NEXT_PUBLIC_RPC_URL || "https://rpc.sepolia.org"],
        },
      },
    }
  : {
      id: 31337,
      name: "Localhost",
      nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
      rpcUrls: {
        default: { http: [process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545"] },
      },
    };

export const publicClient = createPublicClient({
  chain,
  transport: http(),
});

export function getRelayerClient() {
  let privateKey = process.env.RELAYER_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("RELAYER_PRIVATE_KEY not configured");
  }

  if (!privateKey.startsWith("0x")) {
    privateKey = `0x${privateKey}`;
  }

  const account = privateKeyToAccount(privateKey as `0x${string}`);

  return createWalletClient({
    account,
    chain,
    transport: http(),
  });
}

export function getUserWalletClient(privateKey: `0x${string}`) {
  const account = privateKeyToAccount(privateKey);

  return createWalletClient({
    account,
    chain,
    transport: http(),
  });
}

export const CONTRACTS = {
  MOCK_IDRX: (process.env.NEXT_PUBLIC_MOCK_IDRX_ADDRESS || "0x0") as `0x${string}`,
  DEBT_NFT: (process.env.NEXT_PUBLIC_DEBT_NFT_ADDRESS || "0x0") as `0x${string}`,
  REPUTATION_REGISTRY: (process.env.NEXT_PUBLIC_REPUTATION_REGISTRY_ADDRESS || "0x0") as `0x${string}`,
  FACTORY: (process.env.NEXT_PUBLIC_FACTORY_ADDRESS || "0x0") as `0x${string}`,
  PLATFORM_WALLET: (process.env.NEXT_PUBLIC_PLATFORM_WALLET || "0x0") as `0x${string}`,
};

