import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { Link, Navigate, useNavigate } from "react-router-dom";
import client from "../api/client.js";
import { userStore } from "../Helper/userStore.js";
import useUser from "../Hooks/useUser.js";

const schema = Yup.object({
  email: Yup.string().email("Введите корректный email").required("Введите email"),
  password: Yup.string().required("Введите пароль"),
});
const inputClass = "auth-input";
const buttonClass = "auth-submit";

export default function LoginPage() {
  const user = useUser();
  const navigate = useNavigate();
  if (user) return <Navigate to="/expenses" replace />;

  async function handleSubmit(values, { setSubmitting, setStatus }) {
    setStatus("");
    try {
      const { data } = await client.post("/auth/login", values);
      userStore.login(data.user);
      navigate("/expenses", { replace: true });
    } catch (error) {
      setStatus(error.response?.data?.error ?? "Не удалось войти. Проверьте соединение и попробуйте снова.");
    } finally {
      setSubmitting(false);
    }
  }

  return <section className="auth-screen">
    <div className="auth-card" aria-labelledby="auth-title">
      <div className="auth-brand"><span className="auth-brand-mark" aria-hidden="true">✓</span> MyTask</div>
      <h1 className="auth-title" id="auth-title">Войти в аккаунт</h1>
      <p className="auth-description">Продолжите планировать свои расходы</p>
    <Formik initialValues={{ email: "", password: "" }} validationSchema={schema} onSubmit={handleSubmit}>
      {({ isSubmitting, errors, touched, status }) => <Form className="grid gap-4" noValidate>
        {[{ name: "email", label: "Email", type: "email" }, { name: "password", label: "Пароль", type: "password" }].map((field) => <div key={field.name}>
          <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={field.name}>{field.label}</label>
          <Field className={inputClass} id={field.name} name={field.name} type={field.type} autoComplete={field.name === "email" ? "email" : "current-password"} disabled={isSubmitting} aria-invalid={Boolean(errors[field.name] && touched[field.name])} aria-describedby={touched[field.name] && errors[field.name] ? `${field.name}-error` : undefined} />
          <ErrorMessage name={field.name}>{(message) => <span className="auth-error" id={`${field.name}-error`} role="alert">{message}</span>}</ErrorMessage>
        </div>)}
        {status && <p className="auth-error" role="alert">{status}</p>}
        <button className={buttonClass} type="submit" disabled={isSubmitting}>{isSubmitting && <span className="auth-spinner" aria-hidden="true" />}{isSubmitting ? "Вход..." : "Войти"}</button>
        <p className="text-sm text-slate-600">Нет аккаунта? <Link className="text-blue-700 underline" to="/signup">Зарегистрироваться</Link></p>
      </Form>}
    </Formik>
    </div>
  </section>;
}
