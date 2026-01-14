"use client";

import { useActiveAccount, useAutoConnect } from "thirdweb/react";
import { useRouter, usePathname } from "@/i18n/routing";
import { usePathname as useNextPathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Loader2 } from "lucide-react";
import { client, mantleSepolia } from "@/lib/thirdweb/client";
import { inAppWallet, createWallet } from "thirdweb/wallets";
import { useTranslations } from "next-intl";

const wallets = [
  inAppWallet({
    auth: {
      options: ["google", "email"],
    },
    smartAccount: {
      chain: mantleSepolia,
      sponsorGas: true,
    },
  }),
  createWallet("io.metamask"),
  createWallet("com.coinbase.wallet"),
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tc = useTranslations("common");
  const account = useActiveAccount();
  const router = useRouter();
  const pathname = usePathname();
  const nextPathname = useNextPathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [lastCheckedAddress, setLastCheckedAddress] = useState<string | null>(null);
  
  const { isLoading: isAutoConnecting } = useAutoConnect({
    client,
    wallets,
  });

  useEffect(() => {
    if (!isAutoConnecting && !account) {
      router.push("/login");
    }
  }, [isAutoConnecting, account, router]);

  useEffect(() => {
    if (!account?.address) {
      setProfileChecked(false);
      setIsCheckingProfile(false);
      setLastCheckedAddress(null);
      return;
    }

    if (account.address !== lastCheckedAddress) {
      setProfileChecked(false);
      setIsCheckingProfile(true);
      setLastCheckedAddress(account.address);
    }

    if (profileChecked) {
      setIsCheckingProfile(false);
      return;
    }

    if (nextPathname.includes("/profile")) {
      setProfileChecked(true);
      setIsCheckingProfile(false);
      return;
    }
    
    fetch(`/api/profile?address=${account.address}`)
      .then(res => res.json())
      .then(data => {
        if (!data.profile || !data.profile.nama || !data.profile.whatsapp) {
          router.push(`/profile?returnTo=${encodeURIComponent(pathname)}`);
        }
        setProfileChecked(true);
      })
      .catch(() => {
        setProfileChecked(true);
      })
      .finally(() => {
        setIsCheckingProfile(false);
      });
  }, [account?.address, nextPathname, pathname, router, profileChecked, lastCheckedAddress]);

  if (isAutoConnecting || !account || (isCheckingProfile && !profileChecked)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">{tc("loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-72">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
