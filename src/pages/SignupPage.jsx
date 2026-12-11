import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useNavigate } from "react-router-dom";
import client from "../api/client.js";
import { userStore } from "../Helper/userStore.js";
import useUser from "../Hooks/useUser.js";

const schema = Yup.object({
  name: Yup.string().min(2, "Минимум 2 символа").required("Введите имя"),
  email: Yup.string().email("Введите корректный email").required("Введите email"),
  password: Yup.string().min(6, "Минимум 6 символов").required("Введите пароль"),
  confirmPassword: Yup.string().oneOf([Yup.ref("password")], "Пароли не совпадают").required("Повторите пароль"),
});
const inputClass = "auth-input";
const buttonClass = "auth-submit";

export default function SignupPage() {
  const user = useUser();
  const navigate = useNavigate();
  if (user) return <Navigate to="/expenses" replace />;

  async function handleSubmit({ name, email, password }, { setSubmitting, setStatus }) {
    setStatus("");
    try {
      const { data } = await client.post("/auth/signup", { name, email, password });
      userStore.login(data.user);
      navigate("/expenses", { replace: true });
    } catch (error) {
      setStatus(error.response?.data?.error ?? "Не удалось зарегистрироваться. Попробуйте снова.");
    } finally {
      setSubmitting(false);
    }
  }

  const fields = [
    { name: "name", label: "Имя", type: "text", autocomplete: "name" },
    { name: "email", label: "Email", type: "email", autocomplete: "email" },
    { name: "password", label: "Пароль", type: "password", autocomplete: "new-password" },
    { name: "confirmPassword", label: "Повторите пароль", type: "password", autocomplete: "new-password" },
  ];
  return <section className="auth-screen">
    <div className="auth-card auth-card-signup" aria-labelledby="auth-title">
      <div className="auth-brand"><span className="auth-brand-mark" aria-hidden="true">✓</span> MyTask</div>
      <h1 className="auth-title" id="auth-title">Создать аккаунт</h1>
      <p className="auth-description">Начните управлять своими расходами</p>
    <Formik initialValues={{ name: "", email: "", password: "", confirmPassword: "" }} validationSchema={schema} onSubmit={handleSubmit}>
      {({ isSubmitting, errors, touched, status }) => <Form className="grid gap-4" noValidate>
        {fields.map((field) => <div key={field.name}>
          <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={field.name}>{field.label}</label>
          <Field className={inputClass} id={field.name} name={field.name} type={field.type} autoComplete={field.autocomplete} disabled={isSubmitting} aria-invalid={Boolean(errors[field.name] && touched[field.name])} aria-describedby={touched[field.name] && errors[field.name] ? `${field.name}-error` : undefined} />
          <ErrorMessage name={field.name}>{(message) => <span className="auth-error" id={`${field.name}-error`} role="alert">{message}</span>}</ErrorMessage>
        </div>)}
        {status && <p className="auth-error" role="alert">{status}</p>}
        <button className={buttonClass} type="submit" disabled={isSubmitting}>{isSubmitting && <span className="auth-spinner" aria-hidden="true" />}{isSubmitting ? "Регистрация..." : "Зарегистрироваться"}</button>
        <p className="text-sm text-slate-600">Уже есть аккаунт? <Link className="text-blue-700 underline" to="/login">Войти</Link></p>
      </Form>}
    </Formik>
    </div>
  </section>;
}
