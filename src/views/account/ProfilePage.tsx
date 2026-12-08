'use client';

import { useState, type ChangeEvent } from "react";
import BackLink from "../../components/account/BackLink";
import PfField from "../../components/account/PfField";
import { getUser, updateUser, isMobile } from "../../lib/auth";
import { useLoginModal } from "../../context/LoginModalContext";
import type { User } from "../../types";

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
}

// Profile Information – read-only fields until "Edit" is pressed (Figma: Profile)
export default function ProfilePage() {
  const { openLogin } = useLoginModal();
  const loggedIn = !!getUser();
  const user: Partial<User> = getUser() || {};
  const initial: ProfileForm = {
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  };
  const [form, setForm] = useState<ProfileForm>(initial);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});

  const set = (k: keyof ProfileForm) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = () => {
    const err: Partial<Record<keyof ProfileForm, string>> = {};
    if (!form.name.trim()) err.name = "Please enter your name";
    if (form.phone && !isMobile(form.phone))
      err.phone = "Enter a valid 10-digit mobile number";
    setErrors(err);
    if (Object.keys(err).length) return;
    updateUser({
      name: form.name.trim(),
      phone: form.phone.trim(),
    });
    setEditing(false);
  };
  const cancel = () => {
    setForm(initial);
    setErrors({});
    setEditing(false);
  };

  const field = (
    k: keyof ProfileForm,
    placeholder: string,
    type = "text",
    locked = false,
  ) => (
    <PfField
      type={type}
      value={form[k]}
      onChange={set(k)}
      placeholder={placeholder}
      readOnly={locked || !editing}
      error={errors[k]}
    />
  );

  return (
    <div className="profile">
      <div className="profile__main">
        <div className="profile__titlerow">
          <BackLink className="profile__back" />
          <h1 className="account__title">
            <span className="pf-full">Profile Information</span>
            <span className="pf-short">Profile Info</span>
          </h1>
        </div>
        <p className="account__sub">Update your profile and keep it secure</p>
        <div className="profile__fields">
          {field("name", "Name")}
          {field("email", "Email", "email", true) /* login ID – not editable */}
          {field("phone", "Mobile number (optional)", "tel")}
        </div>
      </div>
      <div className="profile__actions">
        {editing ? (
          <>
            <button type="button" className="btn-dark" onClick={save}>
              Save
            </button>
            <button type="button" className="btn-outline" onClick={cancel}>
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn-dark"
            onClick={() =>
              loggedIn
                ? setEditing(true)
                : openLogin({ redirectTo: "/account/profile" })
            }
          >
            Edit
          </button>
        )}
      </div>
    </div>
  );
}
