require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20", // Versi ini udah sangat stabil untuk ZKP
  networks: {
    besuLocal: {
      url: "http://127.0.0.1:8545", // Menuju ke port Besu kamu
      // Ini adalah private key default untuk node dev/test di ekosistem Ethereum/Besu.
      // (Boleh dipakai karena ini cuma jaringan lokal tertutup)
      accounts: ["0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63"]
    }
  }
};