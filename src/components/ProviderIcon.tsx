import React from "react";
import { Cpu, Sparkles, Terminal, Wrench } from "lucide-react";
import { Provider } from "../types/account";

interface ProviderBadgeProps {
  provider: Provider;
  size?: "sm" | "md";
}

export const ProviderIcon: React.FC<ProviderBadgeProps> = ({
  provider,
  size = "sm",
}) => {
  const cls = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  switch (provider) {
    case "Gemini":
      return <Sparkles className={cls} aria-hidden="true" />;
    case "Claude":
      return <Cpu className={cls} aria-hidden="true" />;
    case "ChatGPT / Codex":
      return <Terminal className={cls} aria-hidden="true" />;
    case "Custom":
      return <Wrench className={cls} aria-hidden="true" />;
  }
};
