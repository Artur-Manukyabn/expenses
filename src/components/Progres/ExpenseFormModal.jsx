import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import ReactModal from "react-modal";

const schema = Yup.object({
  title: Yup.string().trim().required("Введите название расхода"),
  categoryId: Yup.string(),
  minValue: Yup.number().typeError("Введите число").min(0, "Сумма не может быть отрицательной").required("Обязательное поле"),
  maxValue: Yup.number().typeError("Введите число").min(0, "Сумма не может быть отрицательной").required("Обязательное поле").moreThan(Yup.ref("minValue"), "Лимит должен быть больше минимума"),
  currentAmount: Yup.number().typeError("Введите число").min(0, "Сумма не может быть отрицательной").required("Обязательное поле"),
});

const inputClass = "min-h-11 w-full rounded-md border border-slate-600 bg-slate-950 px-3 text-base text-slate-100 transition-colors placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-60";
const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export default function ExpenseFormModal({ isOpen, onClose, onSave, initialData, title, categories = [] }) {
  if (!isOpen) return null;
  const values = {
    title: initialData?.title ?? "",
    categoryId: initialData?.categoryId ?? "",
    minValue: initialData?.minValue ?? "",
    maxValue: initialData?.maxValue ?? "",
    currentAmount: initialData?.currentAmount ?? "",
  };

  return <ReactModal
    isOpen
    onRequestClose={onClose}
    shouldCloseOnOverlayClick
    contentLabel={title}
    aria={{ modal: true, labelledby: "expense-form-title" }}
    className="expense-modal"
    overlayClassName="expense-modal-overlay"
  >
    <header className="mb-6 border-b border-slate-700 pb-4">
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-300">Бюджет</p>
      <h2 className="text-xl font-semibold text-white" id="expense-form-title">{title}</h2>
    </header>
    <Formik initialValues={values} validationSchema={schema} enableReinitialize onSubmit={async (formValues, { setSubmitting, setStatus }) => {
      setStatus("");
      try {
        await onSave({
          title: formValues.title.trim(),
          categoryId: formValues.categoryId || null,
          minValue: Number(formValues.minValue),
          maxValue: Number(formValues.maxValue),
          currentAmount: Number(formValues.currentAmount),
        });
        onClose();
      } catch (error) {
        setStatus(error.response?.data?.error ?? error.message ?? "Не удалось сохранить расход.");
      } finally {
        setSubmitting(false);
      }
    }}>
      {({ isSubmitting, errors, touched, status, values: formValues }) => {
        const exceedsLimit = Number(formValues.currentAmount) > Number(formValues.maxValue);
        const field = (name, label, type = "number") => <div className="grid min-w-0 gap-1.5">
          <label className="text-sm font-medium text-slate-300" htmlFor={`expense-${name}`}>{label}</label>
          <Field className={`${inputClass} ${name === "currentAmount" && exceedsLimit ? "border-red-500 focus-visible:border-red-500 focus-visible:outline-red-500" : ""}`} id={`expense-${name}`} name={name} type={type} min={type === "number" ? "0" : undefined} step={type === "number" ? "any" : undefined} disabled={isSubmitting} aria-invalid={Boolean((errors[name] && touched[name]) || (name === "currentAmount" && exceedsLimit))} aria-describedby={[
            touched[name] && errors[name] ? `expense-${name}-error` : null,
            name === "currentAmount" && exceedsLimit ? "expense-limit-warning" : null,
          ].filter(Boolean).join(" ") || undefined} />
          <ErrorMessage name={name}>{(message) => <span className="text-sm text-red-300" id={`expense-${name}-error`} role="alert">{message}</span>}</ErrorMessage>
          {name === "currentAmount" && exceedsLimit && <span className="text-sm text-red-300" id="expense-limit-warning" role="status">Сумма превышает лимит</span>}
        </div>;

        return <Form className="grid gap-5" aria-labelledby="expense-form-title" aria-busy={isSubmitting} noValidate>
          {field("title", "Название расхода", "text")}
          <div className="grid gap-1.5">
            <label className="text-sm font-medium text-slate-300" htmlFor="expense-categoryId">Категория</label>
            <Field name="categoryId">{({ field: categoryField }) => <select {...categoryField} className={inputClass} id="expense-categoryId" disabled={isSubmitting}>
              <option value="">Без категории</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>}</Field>
          </div>
          <fieldset className="grid grid-cols-1 gap-4 rounded-xl border border-slate-700 bg-slate-950 p-4 sm:grid-cols-2">
            <legend className="px-2 text-sm font-semibold text-slate-200">Суммы</legend>
            {field("minValue", "Минимальная сумма")}
            {field("maxValue", "Максимальная сумма / лимит")}
            <div className="sm:col-span-2">{field("currentAmount", "Текущая сумма")}</div>
          </fieldset>
          {status && <p className="rounded-lg border border-red-900 bg-red-950/70 p-3 text-sm text-red-200" role="alert">{status}</p>}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-700 pt-4 sm:flex-row">
            <button className={`${buttonClass} border border-slate-600 bg-transparent text-slate-200 hover:bg-slate-800 focus-visible:outline-slate-300`} type="button" onClick={onClose} disabled={isSubmitting}>Отмена</button>
            <button className={`${buttonClass} bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline-blue-400`} type="submit" disabled={isSubmitting}>{isSubmitting ? "Сохранение..." : "Сохранить"}</button>
          </div>
        </Form>;
      }}
    </Formik>
  </ReactModal>;
}
