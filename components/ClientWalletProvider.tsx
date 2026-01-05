'use client';

import React, { FC, ReactNode, useMemo } from 'react';
import {
  ConnectionProvider,
  WalletProvider,
} from '@solana/wallet-adapter-react';
import {
  WalletModalProvider,
  WalletMultiButton,
} from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';

import '@solana/wallet-adapter-react-ui/styles.css';

interface ClientWalletProviderProps {
  children: ReactNode;
}

export const ClientWalletProvider: FC<ClientWalletProviderProps> = ({ children }) => {
  // devnet pour le sandbox
  const endpoint = useMemo(() => clusterApiUrl('devnet'), []);
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {/* On place un header simple avec le bouton connect */}
          <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
            <header className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
              <div className="font-semibold">
                NFT Mint UI (devnet)
              </div>
              <WalletMultiButton />
            </header>
            <main className="flex-1 flex flex-col items-center justify-center p-4">
              {children}
            </main>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
