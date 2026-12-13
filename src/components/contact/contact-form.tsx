"use client";

import { personalDataConsentPublication } from "@/content/legal";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

import type { ContactFormState } from "@/features/contact/submit";

type ContactFormProps = {
  action: (
    state: ContactFormState,
    formData: FormData,
  ) => Promise<ContactFormState>;
};

const initialState: ContactFormState = { status: "idle", message: "" };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button className="button button-primary" disabled={pending} type="submit">
      {pending ? "Отправка..." : "Отправить письмо"}
    </button>
  );
}

export function ContactForm({ action }: ContactFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    const target = container.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?? container.current?.querySelector<HTMLElement>('[role="status"], [role="alert"]');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "center", behavior: "instant" });
  }, [state]);

  const values = state.status === "success" ? undefined : state.values;

  return (
    <div ref={container} className="contact-form" id="contact-form">
      <h2 id="contact-form-title">Написать через сайт</h2>
      <p>Расскажите о ситуации и оставьте электронную почту для ответа. Все поля обязательны.</p>

      {state.status === "success" ? (
        <p className="contact-form-success" tabIndex={-1} role="status">
          {state.message}
        </p>
      ) : null}
      {state.status === "error" ? (
        <p className="contact-form-error" tabIndex={-1} role="alert">
          {state.message}
        </p>
      ) : null}

      <form
        action={formAction}
        aria-describedby="contact-form-privacy"
        aria-labelledby="contact-form-title"
        key={state.status === "success" ? state.message : "contact-form"}
      >
        <label className="contact-field">
          Имя
          <input
            aria-describedby={state.errors?.name ? "contact-name-error" : undefined}
            aria-invalid={Boolean(state.errors?.name)}
            autoComplete="name"
            defaultValue={values?.name ?? ""}
            id="contact-name"
            minLength={2}
            maxLength={80}
            name="name"
            required
            type="text"
          />
        </label>
        {state.errors?.name ? (
          <p className="contact-form-error" id="contact-name-error" role="alert">
            {state.errors.name}
          </p>
        ) : null}

        <label className="contact-field">
          Электронная почта
          <input
            aria-describedby={state.errors?.email ? "contact-email-error" : undefined}
            aria-invalid={Boolean(state.errors?.email)}
            autoComplete="email"
            defaultValue={values?.email ?? ""}
            id="contact-email"
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </label>
        {state.errors?.email ? (
          <p className="contact-form-error" id="contact-email-error" role="alert">
            {state.errors.email}
          </p>
        ) : null}

        <div className="contact-field">
          <label htmlFor="contact-message">Сообщение</label>
          <p className="field-hint" id="contact-sensitive-warning">Укажите город и кратко опишите, какая помощь нужна. Не указывайте сведения о здоровье, паспортные и банковские данные, а также персональные данные других людей.</p>
          <textarea
            aria-describedby={state.errors?.message ? "contact-sensitive-warning contact-message-error" : "contact-sensitive-warning"}
            aria-invalid={Boolean(state.errors?.message)}
            defaultValue={values?.message ?? ""}
            id="contact-message"
            minLength={10}
            maxLength={4000}
            name="message"
            required
            rows={7}
          />
        </div>
        {state.errors?.message ? (
          <p className="contact-form-error" id="contact-message-error" role="alert">
            {state.errors.message}
          </p>
        ) : null}

        <label aria-hidden="true" className="donation-honeypot">
          Сайт
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>

        <input type="hidden" name="consentVersion" value={personalDataConsentPublication.version} />
        <label className="contact-form-privacy" id="contact-form-privacy">
          <input type="checkbox" name="acceptedPersonalData" required aria-invalid={Boolean(state.errors?.acceptedPersonalData)} aria-describedby={state.errors?.acceptedPersonalData ? "contact-consent-error" : undefined} />
          <span>Я даю <a href="/personal-data-consent" target="_blank" rel="noopener noreferrer" title="Откроется в новой вкладке">согласие на обработку персональных данных</a> и ознакомился с <a href="/privacy" target="_blank" rel="noopener noreferrer" title="Откроется в новой вкладке">политикой конфиденциальности</a>.</span>
        </label>

        {state.errors?.acceptedPersonalData ? <p className="contact-form-error" id="contact-consent-error">{state.errors.acceptedPersonalData}</p> : null}

        <SubmitButton />
      </form>
    </div>
  );
}
