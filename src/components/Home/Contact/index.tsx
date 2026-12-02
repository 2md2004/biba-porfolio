'use client'
import { useState } from 'react';
import { Icon } from '@iconify/react';
import { contact, site } from '@/content/site';
import SectionHeading from '@/components/Common/SectionHeading';

const inputClass =
  'w-full rounded-lg border border-border bg-transparent px-4 py-3 text-base text-midnight_text transition-colors placeholder:text-grey focus:border-primary focus-visible:outline-0 dark:border-dark_border dark:text-white dark:focus:border-primary';

const Contact = () => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const update = (field: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = form.subject || `Prise de contact — ${form.firstName} ${form.lastName}`;
    const body = [
      `Nom : ${form.firstName} ${form.lastName}`,
      `E-mail : ${form.email}`,
      '',
      form.message,
    ].join('\n');

    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 overflow-x-hidden bg-darkmode dark:bg-darklight"
    >
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-7">
          <div
            className="md:col-span-6"
            data-aos="fade-left"
            data-aos-delay="200"
            data-aos-duration="1000"
          >
            <SectionHeading
              number="05"
              eyebrow={contact.eyebrow}
              title={contact.title}
              tone="dark"
              animation="fade-left"
              className="mb-6"
            />

            <p className="max-w-lg text-base leading-relaxed text-white/60">
              {contact.intro}
            </p>

            <div className="mt-10 grid grid-cols-6 gap-y-8 border-b border-dark_border pb-10">
              <div className="col-span-6 sm:col-span-3">
                <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">
                  <Icon icon="solar:phone-linear" width="16" height="16" />
                  Téléphone
                </span>
                <a
                  href={site.phoneHref}
                  className="mt-2 block text-lg text-white transition-colors hover:text-primary"
                >
                  {site.phoneDisplay}
                </a>
              </div>
              <div className="col-span-6 sm:col-span-3">
                <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">
                  <Icon icon="solar:letter-linear" width="16" height="16" />
                  E-mail
                </span>
                <a
                  href={`mailto:${site.email}`}
                  className="mt-2 block break-all text-lg text-white transition-colors hover:text-primary"
                >
                  {site.email}
                </a>
              </div>
              <div className="col-span-6">
                <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">
                  <Icon icon="solar:map-point-linear" width="16" height="16" />
                  Localisation
                </span>
                <p className="mt-2 text-lg text-white">{site.location}</p>
              </div>
            </div>

            <div className="pt-10">
              <p className="pb-4 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">
                Disponible pour
              </p>
              <div className="flex flex-wrap gap-3">
                {['Design graphique', 'Communication digitale', 'Audiovisuel', 'Community management'].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full border border-dark_border px-3.5 py-1.5 text-sm text-white/70"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>

          <div
            className="md:col-span-6"
            data-aos="fade-right"
            data-aos-delay="200"
            data-aos-duration="1000"
          >
            <div className="relative z-10 mx-auto mt-2 max-w-[50rem] rounded-xl bg-white px-6 py-8 shadow-deatail_shadow dark:bg-darkmode sm:px-9">
              <h2 className="mb-2 text-2xl font-bold text-midnight_text dark:text-white">
                Démarrons la conversation
              </h2>
              <p className="mb-6 text-sm text-grey dark:text-white/50">
                {contact.formNote}
              </p>

              <form className="flex w-full flex-wrap justify-between gap-4" onSubmit={handleSubmit}>
                <div className="flex w-full gap-4">
                  <input
                    className={inputClass}
                    type="text"
                    name="firstName"
                    placeholder="Prénom"
                    autoComplete="given-name"
                    required
                    value={form.firstName}
                    onChange={update('firstName')}
                  />
                  <input
                    className={inputClass}
                    type="text"
                    name="lastName"
                    placeholder="Nom"
                    autoComplete="family-name"
                    required
                    value={form.lastName}
                    onChange={update('lastName')}
                  />
                </div>

                <div className="w-full">
                  <input
                    className={inputClass}
                    type="email"
                    name="email"
                    placeholder="votre@email.com"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={update('email')}
                  />
                </div>

                <div className="w-full">
                  <input
                    className={inputClass}
                    type="text"
                    name="subject"
                    placeholder="Sujet du message"
                    value={form.subject}
                    onChange={update('subject')}
                  />
                </div>

                <div className="w-full">
                  <textarea
                    className={`${inputClass} h-[9.375rem] resize-none`}
                    name="message"
                    placeholder="Parlez-moi de votre projet"
                    required
                    value={form.message}
                    onChange={update('message')}
                  />
                </div>

                <button
                  className="w-full rounded-lg bg-primary py-3 font-medium text-white transition-colors hover:bg-blue-700"
                  type="submit"
                >
                  Envoyer le message
                </button>

                <p className="w-full text-center text-xs text-grey dark:text-white/40" aria-live="polite">
                  {sent
                    ? 'Votre messagerie devrait s’ouvrir avec le message prérempli.'
                    : 'En envoyant, votre logiciel de messagerie s’ouvrira avec le message prérempli.'}
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
