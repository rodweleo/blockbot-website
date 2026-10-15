"use client";

import { isConnected, getAddress, getNetwork } from "@stellar/freighter-api";
import { Horizon } from "@stellar/stellar-sdk";
import { useQuery } from "@tanstack/react-query";

/** Freighter's current account, read fresh each time the query runs. */
async function lookupAddress() {
  const installed = await isConnected();
  if (!installed.isConnected) return undefined;
  return getAddress();
}

// returning the same object identity every time avoids unnecessary re-renders
const addressObject = {
  address: "",
  displayName: "",
};

const TESTNET_SERVER = new Horizon.Server(
  "https://horizon-testnet.stellar.org",
);
const PUBLIC_SERVER = new Horizon.Server("https://horizon.stellar.org");

const addressToHistoricObject = (address: string) => {
  addressObject.address = address;
  addressObject.displayName = `${address.slice(0, 4)}...${address.slice(-4)}`;
  return addressObject;
};

const getAccountBalances = async (address: string) => {
  const network = await getNetwork();
  const server =
    network.network.toLowerCase() === "testnet"
      ? TESTNET_SERVER
      : PUBLIC_SERVER;
  const account = await server.loadAccount(address);

  const balances = account.balances.map((balance) => ({
    asset:
      balance.asset_type === "native"
        ? "XLM"
        : "asset_code" in balance
          ? balance.asset_code
          : "LP",
    amount: balance.balance,
  }));

  if (typeof balances === "string") {
    return [];
  }

  return balances;
};

/**
 * Returns an object containing `address` and `displayName` properties, with
 * the address fetched from Freighter's `getPublicKey` method in a
 * render-friendly way.
 *
 * Before the address is fetched, returns null.
 *
 * Only reports an account after the visitor connected it on this site
 * (WalletContext remembers it); connect/disconnect invalidate this query.
 */

function connectedOnThisSite(): boolean {
  try {
    return !!localStorage.getItem("blockbot:wallet");
  } catch {
    return false;
  }
}

export function useFreighterAccount() {
  return useQuery({
    queryKey: ["freighter-account-details"],
    retry: false,
    queryFn: async () => {
      if (!connectedOnThisSite()) {
        throw new Error("Wallet not connected");
      }
      const isUserConnected = await isConnected();
      const addressDtls = await lookupAddress();
      if (!addressDtls || !addressDtls.address) {
        throw new Error("Account details cannot be found");
      }

      if (addressDtls.error) {
        throw new Error(addressDtls.error);
      }

      const accountBalances = await getAccountBalances(addressDtls.address);
      return {
        accountBalances,
        address: addressDtls.address,
        displayObject: addressToHistoricObject(addressDtls.address),
        isConnected: isUserConnected,
      };
    },
  });
}
