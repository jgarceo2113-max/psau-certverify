"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CameraIcon, KeyIcon, MailIcon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";
import { PasswordInput } from "@/components/shared/password-input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/contexts";
import { getInitials } from "@/lib/utils";
import { SettingsMeta } from "../../constants";
import { useUpdateSettings } from "../../hooks";
import {
  type EmailSettings,
  emailSchema,
  type PasswordSettings,
  type Profile,
  type ProfilePhoto,
  passwordSchema,
  profilePhotoSchema,
  profileSchema,
} from "../../schema";
import { useSettingsStore } from "../../stores";
import { CardWrapper } from "../ui/card-wrapper";
import { FormField } from "../ui/form-field";
import { SaveButton } from "../ui/save-button";

const PROFILE_PHOTO_DIALOG_META = SettingsMeta.photo;
const PASSWORD_DIALOG_META = SettingsMeta.password;
const EMAIL_DIALOG_META = SettingsMeta.email;

const ProfilePhotoForm = () => {
  const [showProfile, setShowProfile] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inputFileRef = useRef<HTMLInputElement>(null);
  const { user, refreshUser } = useUser();
  const { isLoading, updateAccount } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      updateAccount: s.updateAccount,
    })),
  );
  const form = useForm<ProfilePhoto>({
    resolver: zodResolver(profilePhotoSchema),
  });

  const resetForm = () => {
    form.reset();
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const handleDialogClose = useCallback(
    (open: boolean) => {
      if (!isLoading) {
        setShowProfile(open);
        if (!open) resetForm();
      }
    },
    [isLoading, resetForm],
  );

  const handleSubmit = useCallback(
    async (data: ProfilePhoto) => {
      if (!user) return;

      try {
        await updateAccount({ profilePhoto: data.file }, user, "profilePhoto");
        refreshUser();
        handleDialogClose(false);
      } catch (e) {
        console.error("Profile photo update failed", e);
      }
    },
    [updateAccount, refreshUser, user, handleDialogClose],
  );

  const onFileChange = (
    file: File | null,
    onChange: (val: File | null) => void,
  ) => {
    if (preview) URL.revokeObjectURL(preview);
    onChange(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  if (!user) return null;

  return (
    <>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Avatar className="size-25">
          <AvatarImage
            src={
              (user.prefs as { avatarFileId?: string })?.avatarFileId
                ? `/api/avatars?fileId=${(user.prefs as { avatarFileId?: string }).avatarFileId}`
                : undefined
            }
            alt={user.name}
          />
          <AvatarFallback className="text-4xl font-bold">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>

        <div className="text-center sm:text-left flex-1">
          <h3 className="font-semibold text-lg leading-none line-clamp-1">
            {user.name}
          </h3>
          <p className="text-muted-foreground text-sm mt-1">{user.email}</p>
          <Button
            size="sm"
            variant="secondary"
            className="mt-2"
            onClick={() => setShowProfile(true)}
          >
            <CameraIcon /> Change Photo
          </Button>
        </div>
      </div>

      <Dialog open={showProfile} onOpenChange={handleDialogClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{PROFILE_PHOTO_DIALOG_META.title}</DialogTitle>
            <DialogDescription>
              {PROFILE_PHOTO_DIALOG_META.description}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-4"
            >
              <FormField control={form.control} name="file" showError={false}>
                {(field) => (
                  <input
                    ref={inputFileRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    className="sr-only"
                    onChange={(e) =>
                      onFileChange(e.target.files?.[0] ?? null, field.onChange)
                    }
                  />
                )}
              </FormField>

              <Avatar className="size-32 mx-auto">
                <AvatarImage src={preview ?? undefined} alt="Preview" />
                <AvatarFallback className="text-4xl font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>

              <p className="text-sm text-destructive text-center">
                {form.formState.errors.file?.message}
              </p>

              <Button
                type="button"
                className="w-full"
                variant="outline"
                onClick={() => inputFileRef.current?.click()}
              >
                <CameraIcon /> Choose Photo
              </Button>

              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  Upload
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

const PasswordChangeForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { user } = useUser();
  const { isLoading, updateAccount } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      updateAccount: s.updateAccount,
    })),
  );
  const form = useForm<PasswordSettings>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  const handleDialogClose = useCallback(
    (open: boolean) => {
      if (!isLoading) {
        setShowPassword(open);
        if (!open) form.reset();
      }
    },
    [isLoading, form],
  );

  const handleSubmit = useCallback(
    async (data: PasswordSettings) => {
      if (!user) return;

      try {
        await updateAccount({ password: { ...data } }, user, "password");
        handleDialogClose(false);
      } catch (e) {
        console.error("Password update failed", e);
      }
    },
    [updateAccount, user, handleDialogClose],
  );

  if (!user) return null;

  return (
    <>
      <Button variant="outline" onClick={() => setShowPassword(true)}>
        <KeyIcon />
        Change Password
      </Button>

      <Dialog open={showPassword} onOpenChange={handleDialogClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{PASSWORD_DIALOG_META.title}</DialogTitle>
            <DialogDescription>
              {PASSWORD_DIALOG_META.description}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleSubmit)}
              noValidate
            >
              <FormField
                control={form.control}
                name="oldPassword"
                className="space-y-1"
                label="Old Password"
                errorPosition="bottom"
              >
                {(field) => (
                  <PasswordInput
                    placeholder="Enter old password"
                    maxLength={128}
                    {...field}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="newPassword"
                className="space-y-1"
                label="New Password"
                errorPosition="bottom"
              >
                {(field) => (
                  <PasswordInput
                    placeholder="Enter new password"
                    maxLength={128}
                    {...field}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="confirmPassword"
                className="space-y-1"
                label="Confirm Password"
                errorPosition="bottom"
              >
                {(field) => (
                  <PasswordInput
                    placeholder="Confirm new password"
                    maxLength={128}
                    {...field}
                  />
                )}
              </FormField>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isLoading}>
                  Update Password
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

const EmailChangeForm = () => {
  const [showEmail, setShowEmail] = useState(false);
  const { user, refreshUser } = useUser();
  const { isLoading, updateAccount } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      updateAccount: s.updateAccount,
    })),
  );
  const form = useForm<EmailSettings>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "", password: "" },
  });
  if (!user) return null;

  const handleDialogClose = useCallback(
    (open: boolean) => {
      if (!isLoading) {
        setShowEmail(open);
        if (!open) form.reset();
      }
    },
    [isLoading, form],
  );

  const handleSubmit = useCallback(
    async (data: EmailSettings) => {
      try {
        await updateAccount({ email: { ...data } }, user, "email");
        refreshUser();
        handleDialogClose(false);
      } catch (e) {
        console.error("Email update failed", e);
      }
    },
    [updateAccount, user, refreshUser, handleDialogClose],
  );

  return (
    <>
      <Button variant="outline" onClick={() => setShowEmail(true)}>
        <MailIcon />
        Change Email
      </Button>

      <Dialog open={showEmail} onOpenChange={handleDialogClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{EMAIL_DIALOG_META.title}</DialogTitle>
            <DialogDescription>
              {EMAIL_DIALOG_META.description}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(handleSubmit)}
              noValidate
            >
              <FormField
                control={form.control}
                name="email"
                className="space-y-1"
                label="New Email"
                errorPosition="bottom"
              >
                {(field) => (
                  <Input
                    type="email"
                    placeholder="Enter new email"
                    {...field}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="password"
                className="space-y-1"
                label="Password"
                errorPosition="bottom"
              >
                {(field) => (
                  <PasswordInput
                    placeholder="Enter password"
                    maxLength={128}
                    {...field}
                  />
                )}
              </FormField>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isLoading}>
                  Update Email
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

const ProfileInfoForm = () => {
  const { user, refreshUser } = useUser();
  const { isLoading, updateAccount } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      updateAccount: s.updateAccount,
    })),
  );

  if (!user) return null;

  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.name,
    },
  });

  const handleSubmit = useUpdateSettings<Profile>({
    defaultValues: { fullName: user.name },
    update: (d) => updateAccount({ profile: { ...d } }, user, "profile"),
    onSuccess: refreshUser,
  });

  return (
    <Form {...form}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(handleSubmit)}
        noValidate
      >
        <FormField
          control={form.control}
          name="fullName"
          className="space-y-1"
          label="Full Name"
          errorPosition="bottom"
        >
          {(field) => (
            <Input
              type="text"
              placeholder="Enter full name"
              maxLength={128}
              {...field}
            />
          )}
        </FormField>

        <div className="space-y-1">
          <Label htmlFor="roleInput">Role</Label>
          <Input
            type="text"
            value={
              user.labels.includes("admin")
                ? "Admin"
                : user.labels.includes("issuer")
                  ? "Issuer"
                  : "User"
            }
            readOnly
            disabled
          />
          <p className="text-sm text-muted-foreground">
            Roles can only be changed by admins
          </p>
        </div>

        <SaveButton control={form.control} loading={isLoading} />
      </form>
    </Form>
  );
};

export const AccountSettings = () => (
  <CardWrapper settings="account">
    <div className="space-y-6">
      <ProfilePhotoForm />
      <Separator />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PasswordChangeForm />
        <EmailChangeForm />
      </div>
      <Separator />
      <ProfileInfoForm />
    </div>
  </CardWrapper>
);
