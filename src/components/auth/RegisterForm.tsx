import { useState, type ChangeEvent, type FormEvent } from "react";
import TextField from "./TextField";
import { validateRegister, type RegisterErrors } from "../../lib/auth";

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
}

interface RegisterFormProps {
  onSubmit: (form: RegisterFormValues) => Promise<string>; // resolves to an error message, or '' on success
  onLogin: () => void;
}

export default function RegisterForm({ onSubmit, onLogin }: RegisterFormProps) {
  const [form, setForm] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<RegisterErrors>({});

  const set =
    (k: keyof RegisterFormValues, clean: (v: string) => string = (v) => v) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [k]: clean(e.target.value) }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validateRegister(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const serverError = await onSubmit(form);
    if (serverError) setErrors({ [/exists|valid email/i.test(serverError) ? "email" : "password"]: serverError });
  };

  return (
    <form
      className="login__form login__form--register"
      onSubmit={submit}
      noValidate
    >
      <div className="login__top login__top--register">
        <div className="login__intro login__intro--register">
          <h1>
            <span>Create Your Account</span>
          </h1>
          <p>
            Join FITSIDE and be the first to know about new arrivals, Exclusive
            offers and more
          </p>
        </div>

        <div className="login__fields">
          <TextField
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Enter Full Name *"
            value={form.name}
            error={errors.name}
            onChange={set("name")}
          />
          <TextField
            label="Email ID"
            type="email"
            autoComplete="email"
            placeholder="Enter Email ID *"
            value={form.email}
            error={errors.email}
            onChange={set("email")}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create Password (min 8 characters) *"
            value={form.password}
            error={errors.password}
            onChange={set("password")}
          />
        </div>
      </div>

      <div className="login__actions login__actions--register">
        <button type="submit" className="login__btn login__btn--dark">
          Create Account
        </button>
        <p className="login__new">
          Already Have Account?{" "}
          <button type="button" className="login__create" onClick={onLogin}>
            Login
          </button>
        </p>
      </div>
    </form>
  );
}
