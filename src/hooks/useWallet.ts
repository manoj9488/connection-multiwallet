import { useState, useEffect } from "react";

export type WalletInfo = {
  name: string;
  uuid: string;
  rdns: string;
  provider: any;
};

export const useWallet = () => {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);
  const [connectedAccount, setConnectedAccount] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Please select a wallet to connect.",
  );
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // ✅ Detect wallets
  useEffect(() => {
    const storedRdns = localStorage.getItem("selectedWalletRdns");

    if (storedRdns) {
      const handleProvider = (event: CustomEvent) => {
        if (event.detail.info.rdns === storedRdns) {
          const wallet: WalletInfo = {
            name: event.detail.info.name,
            uuid: event.detail.info.uuid,
            rdns: event.detail.info.rdns,
            provider: event.detail.provider,
          };
          setSelectedWallet(wallet);
          setStatusMessage(`Reconnected wallet: ${wallet.name}`);
          localStorage.setItem("walletReconnected", "true");
          window.removeEventListener(
            "eip6963:announceProvider",
            handleProvider as EventListener,
          );
        }
      };

      window.addEventListener(
        "eip6963:announceProvider",
        handleProvider as EventListener,
      );
      window.dispatchEvent(new Event("eip6963:requestProvider"));
    }

    const announceListener = (event: CustomEvent) => {
      setWallets((prev) => {
        if (prev.some((w) => w.uuid === event.detail.info.uuid)) return prev;
        return [
          ...prev,
          {
            name: event.detail.info.name,
            uuid: event.detail.info.uuid,
            rdns: event.detail.info.rdns,
            provider: event.detail.provider,
          },
        ];
      });
    };

    window.addEventListener(
      "eip6963:announceProvider",
      announceListener as EventListener,
    );
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    return () => {
      window.removeEventListener(
        "eip6963:announceProvider",
        announceListener as EventListener,
      );
    };
  }, []);

  const connectWallet = async (wallet: WalletInfo) => {
    if (!wallet) {
      setStatusMessage("No wallet selected.");
      return;
    }

    try {
      const accounts: string[] = await wallet.provider.request({
        method: "eth_requestAccounts",
      });

      if (!accounts || accounts.length === 0) {
        setStatusMessage(
          "No accounts found. Please unlock or create one in the selected wallet.",
        );
        return;
      }

      setConnectedAccount(accounts[0]);
      setSelectedWallet(wallet);
      localStorage.setItem("selectedWalletRdns", wallet.rdns);
      setStatusMessage(`Connected: ${accounts[0]}`);
      setShowSuccessPopup(true);

      // ✅ Listen to provider events
      wallet.provider.on("accountsChanged", (newAccounts: string[]) => {
        if (newAccounts.length === 0) {
          disconnectWallet();
        } else {
          setConnectedAccount(newAccounts[0]);
          setStatusMessage(`Account changed: ${newAccounts[0]}`);
        }
      });

      wallet.provider.on("chainChanged", (chainId: string) => {
        setStatusMessage(`Chain changed: ${chainId}`);
      });

      wallet.provider.on("disconnect", () => {
        disconnectWallet();
      });
    } catch (err: any) {
      if (err.code === 4001) {
        setStatusMessage("User rejected the connection request.");
      } else {
        console.error(`Wallet connection failed for ${wallet.name}`, err);
        setStatusMessage(
          `Connection failed: ${err.message || "Unknown error"}`,
        );
      }
    }
  };

  const disconnectWallet = async () => {
    try {
      console.log("🔌 Full wallet disconnect...");

      // 1️⃣ Clear only wallet-related keys
      localStorage.removeItem("selectedWalletRdns");
      localStorage.removeItem("walletReconnected");

      // 2️⃣ Clear session storage (SafePal fix)
      sessionStorage.clear();

      // 3️⃣ Reset global provider reference
      if (window.selectedWallet) window.selectedWallet = null;

      // 4️⃣ Provider specific cleanup
      if (selectedWallet?.provider) {
        const provider = selectedWallet.provider;

        // Try to revoke permissions (MetaMask supports)
        try {
          await provider.request?.({
            method: "wallet_revokePermissions",
            params: [{ eth_accounts: {} }],
          });
          console.log("✅ Permissions revoked");
        } catch {
          console.log("ℹ️ revokePermissions not supported.");
        }

        // WalletConnect style disconnect
        if (typeof provider.disconnect === "function") {
          try {
            await provider.disconnect();
            console.log("✅ Provider disconnected");
          } catch (e) {
            console.warn("disconnect() failed:", e);
          }
        }

        // Some wallets expose close() (Coinbase, Enkrypt)
        if (typeof provider.close === "function") {
          try {
            await provider.close();
            console.log("✅ Provider closed");
          } catch {}
        }
      }
    } catch (e) {
      console.error("Error clearing wallet session:", e);
    }

    // 5️⃣ Reset state
    setSelectedWallet(null);
    setConnectedAccount(null);
    setStatusMessage(
      "Wallet disconnected. Please select a wallet to reconnect.",
    );

    // 6️⃣ Force provider refresh
    if (
      selectedWallet?.name === "Enkrypt" ||
      selectedWallet?.name === "SafePal"
    ) {
      // These wallets cache aggressively, force hard reload
      setTimeout(() => window.location.reload(), 200);
    } else {
      window.dispatchEvent(new Event("eip6963:requestProvider"));
    }
  };

  return {
    wallets,
    selectedWallet,
    connectedAccount,
    statusMessage,
    showSuccessPopup,
    setShowSuccessPopup,
    connectWallet,
    disconnectWallet,
    setSelectedWallet,
  };
};
