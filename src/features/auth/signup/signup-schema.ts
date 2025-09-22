import z from "zod";

interface LengthRule {
  min: number;
  message: string;
}

interface RegexRule {
  regex: RegExp;
  message: string;
}

interface PasswordRules {
  length: LengthRule;
  lowercase: RegexRule;
  uppercase: RegexRule;
  number: RegexRule;
  special: RegexRule;
}

export const PasswordRules: PasswordRules = {
  length: {
    min: 6,
    message: "Must be at least 6 characters",
  },
  lowercase: {
    regex: /[a-z]/,
    message: "Must contain at least one lowercase letter",
  },
  uppercase: {
    regex: /[A-Z]/,
    message: "Must contain at least one uppercase letter",
  },
  number: { regex: /\d/, message: "Must contain at least one number" },
  special: {
    regex: /[!@#$%^&*(),.?\":{}|<>]/,
    message: "Must contain at least one special character",
  },
};

export const signupSchema = z
  .object({
    fullName: z
      .string({ error: "Full name is required" })
      .nonempty({ error: "Full name is required" })
      .min(5, { error: "Name must be at least 5 characters" })
      .max(128, { error: "Name must not exceed 128 characters" }),
    email: z
      .email({ error: "Invalid email address" })
      .nonempty({ error: "Email is required" }),
    password: z
      .string()
      .nonempty({ error: "Password is required" })
      .min(PasswordRules.length.min, {
        error: PasswordRules.length.message,
      })
      .refine((val) => PasswordRules.lowercase.regex.test(val), {
        error: PasswordRules.lowercase.message,
      })
      .refine((val) => PasswordRules.uppercase.regex.test(val), {
        error: PasswordRules.uppercase.message,
      })
      .refine((val) => PasswordRules.number.regex.test(val), {
        error: PasswordRules.number.message,
      })
      .refine((val) => PasswordRules.special.regex.test(val), {
        error: PasswordRules.special.message,
      }),
    confirmPassword: z.string().nonempty({ error: "Password is required" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;
