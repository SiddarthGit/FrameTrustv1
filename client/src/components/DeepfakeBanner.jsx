import React from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";

const DeepfakeBanner = ({ isDeepfake, size = "sm" }) => {
  if (isDeepfake === undefined || isDeepfake === null) return null;

  const isLarge = size === "lg";

  return (
    <div
      className={`flex items-center gap-1 rounded-full font-semibold shadow-md select-none
        ${isLarge ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs"}
        ${isDeepfake ? "bg-red-500 text-white" : "bg-green-500 text-white"}`}
    >
      {isDeepfake ? (
        <ShieldAlert className={isLarge ? "w-4 h-4" : "w-3 h-3"} />
      ) : (
        <ShieldCheck className={isLarge ? "w-4 h-4" : "w-3 h-3"} />
      )}
      {isDeepfake ? "Fake" : "Real"}
    </div>
  );
};

export default DeepfakeBanner;
