import React from "react";
import type { WalletInfo } from "../hooks/useWallet";
import { logos } from "../logolist";

interface Props {
  wallet: WalletInfo;
  isSelected: boolean;
  onSelect: (wallet: WalletInfo) => void;
}

const WalletOption: React.FC<Props> = ({ wallet, isSelected, onSelect }) => {
  const optionStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    padding: "10px 15px",
    marginBottom: "10px",
    borderRadius: "10px",
    border: isSelected ? "2px solid #4caf50" : "2px solid #ddd",
    cursor: "pointer",
    backgroundColor: "#fff",
    transition: "0.3s",
  };

  const logoStyle: React.CSSProperties = {
    width: "32px",
    height: "32px",
    marginRight: "10px",
  };

  const labelStyle: React.CSSProperties = {
    flex: 1,
    fontWeight: 500,
  };

  return (
    <div style={optionStyle} onClick={() => onSelect(wallet)}>
      <img
        src={logos[wallet.name] || "/assets/notfound.svg"}
        style={logoStyle}
      />
      <span style={labelStyle}>{wallet.name}</span>
      <input type="radio" checked={isSelected} readOnly />
    </div>
  );
};

export default WalletOption;
