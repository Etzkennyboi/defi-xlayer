// X Layer Mainnet Configuration
// Chain ID: 196, RPC: https://rpc.xlayer.tech

export const X_LAYER_CONFIG = {
  chainId: 196,
  chainName: 'X Layer Mainnet',
  rpcUrl: process.env.X_LAYER_RPC || 'https://rpc.xlayer.tech',
  explorerUrl: 'https://www.xlayerscan.com',
  
  // Tokens (X Layer Mainnet addresses)
  tokens: {
    USDC: '0xa8CE8aee21bC2A48a5EF670afCc9274C7bbbC035',
    WETH: '0x4F9a0e51Cd887447e5e206206dAD0947E0393088',
    OKB: '0x08cc0bdDFE1E11B0dE1332B171b3d7eC5DfD52Fa',
  },
  
  // Protocols - placeholder addresses (would be actual contract addresses in production)
  uniswap: {
    router: '0xEC8B0F7Ffe3ae75d7FfAb09429e3675bb63503e4',
    factory: '0xbC13Ca7857e5328310534dF3b76ceb7c1b3aAf86',
    positionManager: '0x7d1D55065C9aEA21d7Ac13d1B3b82A69B7E64Afa',
  },
  
  aave: {
    pool: '0x5e8C8f8a569d5f4d29e250e157800b9F23F33a45',
    dataProvider: '0xf3B9d7e5e073e1cc2Ca887e1d74fA1dd4F4fEcFB',
    wethGateway: '0x6Fc3F76467e714955e94fDF12786245FaD34B3d0',
  },
};

export default X_LAYER_CONFIG;
