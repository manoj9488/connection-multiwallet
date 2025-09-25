import React from "react";
import WalletOption from "./WalletOption";
import { useWallet } from "../hooks/useWallet";

const WalletContainer: React.FC = () => {
  const {
    wallets,
    selectedWallet,
    connectWallet,
    disconnectWallet,
    statusMessage,
    showSuccessPopup,
    setShowSuccessPopup,
    setSelectedWallet,
  } = useWallet();

  const containerStyle: React.CSSProperties = {
    maxWidth: "420px",
    margin: "40px auto",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    backgroundColor: "#f9f9f9",
    fontFamily: "Arial, sans-serif",
  };

  const buttonStyle: React.CSSProperties = {
    padding: "10px 20px",
    margin: "10px 5px 0 0",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  };

  const connectBtnStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: selectedWallet ? "#4caf50" : "#9e9e9e",
    color: "#fff",
  };

  const disconnectBtnStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: "#f44336",
    color: "#fff",
  };

  const statusStyle: React.CSSProperties = {
    marginBottom: "15px",
    fontWeight: "bold",
    color: "#333",
  };

  const popupOverlay: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  };

  const popupContent: React.CSSProperties = {
    backgroundColor: "#fff",
    padding: "25px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
  };

  return (
    <div style={containerStyle}>
      <p style={statusStyle}>{statusMessage}</p>

      {wallets.length === 0 && (
        <p>No wallets detected. Please install a wallet.</p>
      )}

      {wallets.map((wallet) => (
        <WalletOption
          key={wallet.uuid}
          wallet={wallet}
          isSelected={selectedWallet?.uuid === wallet.uuid}
          onSelect={(w) => setSelectedWallet(w)}
        />
      ))}

      <button
        style={connectBtnStyle}
        disabled={!selectedWallet}
        onClick={() => selectedWallet && connectWallet(selectedWallet)}
      >
        Connect
      </button>

      {selectedWallet && (
        <button style={disconnectBtnStyle} onClick={disconnectWallet}>
          Disconnect
        </button>
      )}

      {showSuccessPopup && (
        <div style={popupOverlay}>
          <div style={popupContent}>
            <h2>✅ Wallet Connected!</h2>
            <p>You are now connected and ready to use the app.</p>
            <button
              onClick={() => setShowSuccessPopup(false)}
              style={{
                ...buttonStyle,
                backgroundColor: "#2196f3",
                color: "#fff",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletContainer;
