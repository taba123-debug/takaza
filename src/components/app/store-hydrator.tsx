"use client";
import { useEffect } from "react";
import { useLedger } from "@/store/ledger";

export function StoreHydrator() {
  useEffect(() => {
    Promise.resolve(useLedger.persist.rehydrate()).then(() => useLedger.setState({ hydrated: true }));
  }, []);
  return null;
}
