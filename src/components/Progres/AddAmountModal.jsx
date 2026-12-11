import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import ReactModal from "react-modal";
import client from "../../api/client.js";

const validationSchema = Yup.object({
  amount: Yup.number()
    .typeError("Введите число")
    .required("Введите сумму")
    .moreThan(0, "Сумма должна быть больше нуля"),
});
const buttonClass = "min-h-11 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const inputClass = "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 aria-[invalid=true]:border-red-500 disabled:cursor-not-allowed disabled:opacity-60";

const AddAmountModal = ({ expense, userId, onClose, onSaved }) => {
  const handleSubmit = async (values, { resetForm, setSubmitting, setStatus }) => {
    setStatus("");
    try {
      await client.post(`/users/${userId}/transactions`, { expenseId: expense.id, amount: Number(values.amount) });
      resetForm();
      onSaved();
      onClose();
    } catch (error) {
      const responseError = error.response?.data;
      setStatus(
        typeof responseError === "string"
          ? responseError
          : responseError?.message ?? responseError?.error ?? error.message,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReactModal
      isOpen
      onRequestClose={onClose}
      shouldCloseOnOverlayClick
      contentLabel={`Пополнить расход «${expense.title}»`}
      aria={{ modal: true, labelledby: "add-amount-title" }}
      className="amount-modal relative"
      overlayClassName="expense-modal-overlay"
    >
      <button
        className="absolute right-4 top-3 inline-flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
      >
        ×
      </button>
      <h2 className="mb-6 pr-10 text-xl font-semibold text-gray-900" id="add-amount-title">
        Пополнить: {expense.title}
      </h2>
      <Formik initialValues={{ amount: "" }} validationSchema={validationSchema} onSubmit={handleSubmit}>
        {({ isSubmitting, errors, touched, status }) => (
          <Form className="grid grid-cols-1 gap-4" aria-labelledby="add-amount-title" noValidate>
            <div className="flex min-w-0 flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700" htmlFor="amount">Сумма пополнения</label>
              <Field
                className={inputClass}
                id="amount"
                name="amount"
                type="number"
                min="0.01"
                step="any"
                autoFocus
                aria-invalid={Boolean(errors.amount && touched.amount)}
                aria-describedby={touched.amount && errors.amount ? "amount-error" : undefined}
                disabled={isSubmitting}
              />
              <ErrorMessage name="amount">
                {(message) => <span className="mt-1 text-sm text-red-600" id="amount-error" role="alert">{message}</span>}
              </ErrorMessage>
            </div>
            {status && <p className="text-sm text-red-600" role="alert">{status}</p>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                className="min-h-11 rounded-lg border border-gray-300 px-4 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Отмена
              </button>
              <button className={buttonClass} type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </ReactModal>
  );
};

export default AddAmountModal;
