"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useShallow } from "zustand/react/shallow";
import { getLoggedInUser, loginWithEmail } from "@/actions";
import { LoadingButton } from "@/components/shared/loading-button";
import { PasswordInput } from "@/components/shared/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useUser } from "@/contexts";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

export const loginSchema = z.object({
  email: z
    .email({ error: "Invalid email address" })
    .nonempty({ error: "Email is required" }),
  password: z.string().nonempty({ error: "Password is required" }),
  rememberMe: z.boolean(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const [loading, setLoading] = useState(false);
  const { start, stop, error } = useToastStore(
    useShallow((s) => ({
      start: s.start,
      stop: s.stopSuccess,
      error: s.stopError,
    })),
  );

  const router = useRouter();
  const { setUser } = useUser();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleLogin = useCallback(
    async (data: LoginFormData) => {
      setLoading(true);
      start("Logging in...");

      try {
        const res = await loginWithEmail(data);

        if (res.ok) {
          const user = await getLoggedInUser();
          setUser(user);
          stop("Login successfully");
          router.push("/app/dashboard");
        } else {
          throw new Error(res.error || "Login failed");
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unexpected error ocurred";
        error(message);
      } finally {
        setLoading(false);
        form.reset();
      }
    },
    [form, router, setUser, start, stop, error],
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleLogin)} noValidate>
        <fieldset className="space-y-5" disabled={loading}>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="-space-y-1">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="john_doe@example.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="-space-y-1">
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="••••••••"
                    autoComplete="password"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="flex items-center justify-between gap-4">
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-normal">
                    Remember Me?
                  </FormLabel>
                </FormItem>
              )}
            />

            <a
              href="#"
              className={cn(
                "text-muted-foreground text-sm hover:text-foreground hover:underline",
                loading && "pointer-events-none opacity-50 cursor-not-allowed",
              )}
            >
              Forgot your password
            </a>
          </div>

          <LoadingButton
            className="w-full"
            label="Log In"
            loading={loading}
            loadingLabel="Authenticating..."
            size="lg"
          />
        </fieldset>
      </form>
    </Form>
  );
};

export { LoginForm };
