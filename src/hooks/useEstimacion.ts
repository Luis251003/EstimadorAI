import { useContext } from "react";
import {
  EstimacionContext,
  type EstimacionContextValue,
} from "@/store/EstimacionContext";

export function useEstimacion(): EstimacionContextValue {
  const context = useContext(EstimacionContext);
  if (context === undefined)
    throw new Error(
      "useEstimacion debe utilizarse dentro de EstimacionProvider.",
    );
  return context;
}
