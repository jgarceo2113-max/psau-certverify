import { cn } from "@/lib/utils";
import { CheckIcon, XIcon } from "lucide-react";
import { Control, useWatch } from "react-hook-form";
import { PasswordRules, SignupFormData } from "./signup-schema";

interface PasswordRuleDisplayProps {
  control: Control<SignupFormData>;
}

const PasswordRuleDisplay = ({ control }: PasswordRuleDisplayProps) => {
  const password = useWatch({ control, name: "password" }) || "";

  const rules = Object.entries(PasswordRules).map(([key, rule]) => ({
    label: rule.message,
    valid:
      key === "length"
        ? password.length >= rule.min
        : rule.regex.test(password),
  }));

  return (
    <div className="mt-2 space-y-1 text-xs" aria-label="Password requirements">
      {rules.map((rule, index) => (
        <div
          key={index}
          className={cn(
            "flex items-center gap-2",
            rule.valid
              ? "text-green-800 dark:text-green-400"
              : "text-muted-foreground",
          )}
          role="listitem"
        >
          <span aria-hidden="true">
            {rule.valid ? <CheckIcon size={16} /> : <XIcon size={16} />}
          </span>
          <span>{rule.label}</span>
        </div>
      ))}
    </div>
  );
};

export { PasswordRuleDisplay };
