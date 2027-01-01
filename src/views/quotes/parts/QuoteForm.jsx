import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { serviceById, serviceName } from '@utils/services/ServiceUtility.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { rememberService, sendQuoteRequest } from '@/services/quotes/QuoteRequestService.js';
import { trackQuote } from '@/services/tracking/TrackingService.js';
import { fieldInput, fieldLabel } from '@utils/ui/FieldUtility.js';
import { EMPTY_QUOTE, validateQuote } from '@utils/quotes/QuoteFormUtility.js';
import Button from '@components/ui/Button.jsx';
import QuoteFileField from '@views/quotes/parts/QuoteFileField.jsx';

const INPUT = `${fieldInput('paper')} bg-white px-3`;
const LABEL = fieldLabel('paper');
// Validation reads top to bottom, so focus lands on the first problem on the page.
const FIELD_ORDER = ['name', 'phone', 'email', 'service', 'quantity'];

function today() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function Field({ id, label, error, optional, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={`quote-${id}`} className={LABEL}>
        {label}
        {optional ? <span className="font-400 text-ink-950/75"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`quote-${id}-error`} className="mt-1.5 text-base font-600 text-flare-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Sent({ values, onAgain }) {
  return (
    <div role="status" tabIndex={-1} ref={(el) => el?.focus()} className="outline-none">
      <h2 className="display text-4xl text-ink-950 sm:text-5xl">Request Sent</h2>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-950/85">
        Thank you, {values.name.trim()}. We have your request for {values.quantity} ×{' '}
        {serviceName(values.service)} and will contact you at {values.phone.trim()} or{' '}
        {values.email.trim()}.
      </p>
      <p className="mt-3 text-lg text-ink-950/85">
        Need to add something? Call{' '}
        <a href={SITE.phoneHref} className="font-700 text-flare-deep underline">
          {SITE.phone}
        </a>
        .
      </p>
      <Button type="button" variant="outline-ink" size="lg" className="mt-6" onClick={onAgain}>
        Request Another Quote
      </Button>
    </div>
  );
}

export default function QuoteForm({ ready, initialService = '' }) {
  const [values, setValues] = useState({ ...EMPTY_QUOTE, service: initialService });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const [status, setStatus] = useState('editing');
  const formRef = useRef(null);

  const service = serviceById(values.service);
  const showGarment = !service || service.garment;

  const set = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const input = (key) => ({
    id: `quote-${key}`,
    name: key,
    value: values[key],
    onChange: (event) => set(key, event.target.value),
    className: INPUT,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `quote-${key}-error` : undefined,
  });

  const chooseService = (id) => {
    if (id) rememberService(id);
    set('service', id);
    // Each product has its own locations, so earlier picks may not exist on this one.
    set('placements', []);
  };

  const togglePlacement = (name) =>
    set(
      'placements',
      values.placements.includes(name)
        ? values.placements.filter((item) => item !== name)
        : [...values.placements, name],
    );

  const submit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;
    const found = validateQuote(values);
    setErrors(found);
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    // Hidden from people; only a script fills it in.
    if (formRef.current.elements.website.value) {
      setStatus('sent');
      return;
    }
    setProblem('');
    setStatus('sending');
    try {
      const sent = showGarment ? values : { ...values, garmentColors: '', sizes: '' };
      await sendQuoteRequest(sent, files);
      trackQuote(values.service);
      setStatus('sent');
      window.scrollTo(0, 0);
    } catch {
      setProblem(
        `Your request did not go through. Try again, or call ${SITE.phone} and we will take it by phone.`,
      );
      setStatus('editing');
    }
  };

  if (status === 'sent') {
    return (
      <Sent
        values={values}
        onAgain={() => {
          setValues((current) => ({
            ...EMPTY_QUOTE,
            name: current.name,
            company: current.company,
            phone: current.phone,
            email: current.email,
          }));
          setFiles([]);
          setStatus('editing');
        }}
      />
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      {/* Locked until the app starts, so nothing typed before then is lost. */}
      <fieldset disabled={!ready} className="min-w-0 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="name" label="Name" error={errors.name}>
            <input type="text" autoComplete="name" maxLength={120} {...input('name')} />
          </Field>
          <Field id="company" label="Company" optional>
            <input type="text" autoComplete="organization" maxLength={160} {...input('company')} />
          </Field>
          <Field id="phone" label="Phone" error={errors.phone}>
            <input type="tel" autoComplete="tel" maxLength={40} {...input('phone')} />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input type="email" autoComplete="email" maxLength={200} {...input('email')} />
          </Field>
          <Field id="service" label="Product" error={errors.service}>
            <select {...input('service')} onChange={(event) => chooseService(event.target.value)}>
              <option value="">Choose a product</option>
              {SERVICES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="quantity" label="Estimated Quantity" error={errors.quantity}>
            <input type="number" inputMode="numeric" min="1" step="1" {...input('quantity')} />
          </Field>
          {showGarment ? (
            <>
              <Field id="garmentColors" label="Garment Color" optional>
                <input
                  type="text"
                  placeholder="Black, heather gray"
                  maxLength={300}
                  {...input('garmentColors')}
                />
              </Field>
              <Field id="sizes" label="Sizes" optional>
                <input
                  type="text"
                  placeholder="5 M, 10 L, 5 XL"
                  maxLength={300}
                  {...input('sizes')}
                />
              </Field>
            </>
          ) : null}
        </div>

        {service?.placements.length ? (
          <fieldset>
            <legend className={LABEL}>
              {service.garment ? 'Print Locations' : 'Location'}
              <span className="font-400 text-ink-950/75"> (choose any)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {service.placements.map((name) => (
                <label
                  key={name}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 border border-ink-950/30 bg-white px-4 text-base text-ink-950 has-[:checked]:border-flare-deep"
                >
                  <input
                    type="checkbox"
                    checked={values.placements.includes(name)}
                    onChange={() => togglePlacement(name)}
                    className="h-5 w-5 accent-flare-deep"
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <QuoteFileField files={files} onChange={setFiles} />

        <Field id="neededBy" label="Date You Need It" optional className="sm:max-w-xs">
          <input type="date" min={ready ? today() : undefined} {...input('neededBy')} />
        </Field>

        <Field id="notes" label="Additional Instructions" optional>
          <textarea rows={4} maxLength={4000} {...input('notes')} />
        </Field>

        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {problem ? (
          <p role="alert" className="border-l-4 border-flare bg-white p-4 text-base text-ink-950">
            {problem}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto"
          disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Sending' : 'Send Quote Request'}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </fieldset>
    </form>
  );
}
