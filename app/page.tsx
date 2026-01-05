// Directive Next.js : ce composant s'exécute côté client (navigateur)
// Nécessaire car on utilise des hooks React et des interactions utilisateur
'use client';

// Import des hooks Solana pour interagir avec les wallets
// useWallet : permet d'accéder au wallet connecté (Phantom, etc.)
// useConnection : permet de se connecter au réseau Solana (devnet/mainnet)
import { useWallet } from '@solana/wallet-adapter-react';
import { useConnection } from '@solana/wallet-adapter-react';
// PublicKey : type Solana pour représenter une adresse publique
import { PublicKey } from '@solana/web3.js';
// Hooks React standards
// useMemo : mémorise une valeur calculée (évite les recalculs inutiles)
// useState : gère l'état local du composant (données qui changent)
import React, { useMemo, useState } from 'react';

type DropConfig = {
  name: string;
  network: string;
  candyMachineId: string;
  status: string;
  priceSol: number;
  maxSupply: number;
  remaining: number;
};

const BACKEND_BASE_URL = "http://localhost:8080";

// ID de la Candy Machine sur le réseau devnet
// Une Candy Machine est un smart contract Solana qui gère le minting de NFTs
// Cette constante est définie en dehors du composant car elle ne change jamais
const CANDY_MACHINE_ID = new PublicKey(
  'zhGiUUJzaxBx2Q8ffaRAem1s56NSyMpfmYU8AMM3kGN' // devnet sandbox
);

export default function HomePage() {
  // Hook useWallet : récupère les infos du wallet connecté
  // publicKey : l'adresse publique du wallet (null si aucun wallet connecté)
  const { publicKey } = useWallet();
  // Hook useConnection : récupère la connexion au réseau Solana
  // connection : objet qui permet d'interagir avec la blockchain (lire le solde, envoyer des transactions, etc.)
  const { connection } = useConnection();

  // useState : gère l'état local du composant
  // balance : stocke le solde en SOL (null = pas encore récupéré)
  // setBalance : fonction pour mettre à jour le solde
  const [balance, setBalance] = useState<number | null>(null);
  // loadingBalance : indique si on est en train de charger le solde (pour afficher "Chargement...")
  const [loadingBalance, setLoadingBalance] = useState(false);
  // mintStatus : stocke le message de statut du mint (succès, erreur, info)
  const [mintStatus, setMintStatus] = useState<string | null>(null);
  // mintLoading : indique si le processus de mint est en cours
  const [mintLoading, setMintLoading] = useState(false);
  const [dropStatus, setDropStatus] = useState<DropConfig | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // useMemo : calcule l'adresse raccourcie seulement si publicKey change
  // Évite de recalculer à chaque rendu du composant (optimisation)
  const shortAddress = useMemo(() => {
    // Si pas de wallet connecté, retourne null
    if (!publicKey) return null;
    // Convertit l'adresse en string base58 (format standard Solana)
    const s = publicKey.toBase58();
    // Retourne les 4 premiers + "..." + les 4 derniers caractères
    // Exemple : "AbCd...XyZ1" au lieu de "AbCdEfGhIjKlMnOpQrStUvWxYz1234567890XyZ1"
    return `${s.slice(0, 4)}...${s.slice(-4)}`;
  }, [publicKey]); // Recalcule seulement si publicKey change

  // Fonction asynchrone pour récupérer le solde du wallet
  // async/await : permet d'attendre qu'une opération se termine avant de continuer
  async function handleGetBalance() {
    // Sécurité : si pas de wallet connecté, on ne fait rien
    if (!publicKey) return;

    // Active l'état de chargement (affiche "Chargement..." sur le bouton)
    setLoadingBalance(true);
    try {
      // Récupère le solde en lamports (unité de base Solana, comme les satoshis pour Bitcoin)
      // await : attend que la requête se termine
      const lamports = await connection.getBalance(publicKey);
      // Convertit les lamports en SOL
      // 1 SOL = 1 000 000 000 lamports (1e9 = 1 milliard)
      setBalance(lamports / 1e9);
    } catch (err) {
      // En cas d'erreur (réseau, wallet déconnecté, etc.), on l'affiche dans la console
      console.error("Error fetching balance:", err);
    }
    // Désactive l'état de chargement (que ça ait réussi ou échoué)
    setLoadingBalance(false);
  }

  // Fonction asynchrone pour gérer le mint d'un NFT
  // Cette fonction sera appelée quand l'utilisateur clique sur le bouton "Mint"
  async function handleMintClick() {
    // Vérification : si aucun wallet n'est connecté, on affiche un message et on arrête
    if (!publicKey) {
      setMintStatus("Connecte ton wallet avant de minter.");
      return;
    }

    // Active l'état de chargement et affiche un message initial
    setMintLoading(true);
    setMintStatus("Préparation du mint (placeholder)…");

    try {
      // Ici, plus tard :
      // - soit appel à un backend GCP (Cloud Run)
      // - soit appel direct Candy Machine via SDK
      console.log(
        "TODO: ici on appellera la Candy Machine pour ce wallet, via backend/SDK",
        {
          wallet: publicKey.toBase58(),
          candyMachineId: CANDY_MACHINE_ID.toBase58(),
        }
      );
      // Message de succès (simulation pour l'instant)
      setMintStatus("Mint simulé côté front (aucune transaction envoyée).");
    } catch (e) {
      // En cas d'erreur, on l'affiche dans la console et on met à jour le statut
      console.error(e);
      setMintStatus("Erreur pendant la simulation de mint.");
    } finally {
      // finally : s'exécute toujours, même en cas d'erreur
      // Désactive l'état de chargement
      setMintLoading(false);
    }
  }

  async function handleFetchStatus() {
    setStatusLoading(true);
    setStatusError(null);

    try {
      const res = await fetch(`${BACKEND_BASE_URL}/status`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      // on s'attend à { ok: true, drop: { ... }, timestamp: ... }
      if (!data.drop) {
        throw new Error("Réponse backend inattendue (pas de 'drop')");
      }

      setDropStatus(data.drop as DropConfig);
    } catch (err) {
      console.error("Erreur lors de l'appel /status :", err);
      setStatusError("Impossible de récupérer le statut du drop.");
    } finally {
      setStatusLoading(false);
    }
  }

  // Le JSX retourne ce qui sera affiché à l'écran
  // className : classes Tailwind CSS pour le style
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Titre de la page */}
      <h1 className="text-3xl font-bold text-center">
        Candy Machine Devnet – Sandbox
      </h1>

      {/* Carte d'information : réseau, Candy Machine ID, wallet */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl px-6 py-4 shadow-lg max-w-lg w-full space-y-2">
        {/* Affiche le réseau (devnet = réseau de test) */}
        <div className="text-sm text-slate-300">
          Réseau : <span className="font-mono text-emerald-400">devnet</span>
        </div>
        {/* Affiche l'ID complet de la Candy Machine */}
        <div className="text-sm text-slate-300 break-all">
          Candy Machine ID :{" "}
          <span className="font-mono text-sky-400">
            {CANDY_MACHINE_ID.toBase58()}
          </span>
        </div>
        {/* Affiche l'adresse du wallet connecté (ou un message si aucun wallet) */}
        {/* Opérateur ternaire : condition ? valeurSiVrai : valeurSiFaux */}
        <div className="text-sm text-slate-300">
          Wallet connecté :{" "}
          {shortAddress ? (
            // Si shortAddress existe (wallet connecté), affiche l'adresse raccourcie
            <span className="font-mono text-emerald-400">{shortAddress}</span>
          ) : (
            // Sinon, affiche un message d'instruction
            <span className="italic text-slate-500">
              Connecte Phantom avec le bouton en haut à droite
            </span>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-700 rounded-xl px-6 py-4 shadow-lg max-w-lg w-full space-y-3 mt-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Statut du drop (backend local)</span>
          <button
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium"
            onClick={handleFetchStatus}
            disabled={statusLoading}
          >
            {statusLoading ? "Chargement..." : "Rafraîchir"}
          </button>
        </div>

        {statusError && (
          <p className="text-sm text-red-400">{statusError}</p>
        )}

        {dropStatus ? (
          <div className="text-sm text-slate-300 space-y-1">
            <p>
              Nom :{" "}
              <span className="font-mono text-sky-400">
                {dropStatus.name}
              </span>
            </p>
            <p>
              Réseau (backend) :{" "}
              <span className="font-mono text-emerald-400">
                {dropStatus.network}
              </span>
            </p>
            <p>
              Candy Machine (backend) :{" "}
              <span className="font-mono text-sky-400 break-all">
                {dropStatus.candyMachineId}
              </span>
            </p>
            <p>
              Statut :{" "}
              <span className="font-mono text-amber-300">
                {dropStatus.status}
              </span>
            </p>
            <p>
              Prix :{" "}
              <span className="font-mono">
                {dropStatus.priceSol} SOL
              </span>
            </p>
            <p>
              Supply :{" "}
              <span className="font-mono">
                {dropStatus.maxSupply} total / {dropStatus.remaining} restants
              </span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Clique sur "Rafraîchir" pour charger le statut depuis le backend.
          </p>
        )}
      </div>

      {/* Bouton de mint */}
      <button
        className="mt-4 px-6 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:bg-slate-600 text-white font-medium transition"
        // disabled : désactive le bouton si aucun wallet n'est connecté ou si le mint est en cours
        disabled={!publicKey || mintLoading}
        // onClick : appelle la fonction handleMintClick quand on clique
        onClick={handleMintClick}
      >
        {/* Affiche "Mint en cours…" pendant le chargement, sinon "Mint (placeholder)" */}
        {mintLoading ? "Mint en cours…" : "Mint (placeholder)"}
      </button>

      {/* Affichage du statut du mint */}
      {mintStatus && (
        <p className="text-sm text-slate-300 mt-2 text-center">
          {mintStatus}
        </p>
      )}

      {/* Message explicatif pour les utilisateurs */}
      <p className="text-xs text-slate-500 max-w-md text-center">
        Pour l'instant, ce bouton ne fait rien côté blockchain. Il sert juste de
        placeholder pour brancher plus tard le SDK ou un backend GCP pro.
      </p>

      {/* Section du solde : affichée seulement si un wallet est connecté */}
      {/* && : rendu conditionnel - si publicKey existe, affiche la div */}
      {publicKey && (
        <div className="bg-slate-900 border border-slate-700 rounded-xl px-6 py-4 shadow-lg max-w-lg w-full space-y-4">
          {/* Affiche le solde en SOL */}
          <div className="text-sm text-slate-300">
            Solde :{" "}
            {/* Si balance est null, affiche "--", sinon affiche le solde avec 4 décimales */}
            {balance === null
              ? "--"
              : `${balance.toFixed(4)} SOL` // toFixed(4) = 4 chiffres après la virgule
            }
          </div>

          {/* Bouton pour récupérer le solde */}
          <button
            className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 transition"
            // Appelle la fonction handleGetBalance quand on clique
            onClick={handleGetBalance}
            // Désactive le bouton pendant le chargement (évite les clics multiples)
            disabled={loadingBalance}
          >
            {/* Affiche "Chargement..." pendant le chargement, sinon "Get balance" */}
            {loadingBalance ? "Chargement..." : "Get balance"}
          </button>
        </div>
      )}
    </div>
  );
}
