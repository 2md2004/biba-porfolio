'use client'
import { useState } from 'react';
import { Icon } from '@iconify/react';
import type {
  contact as contactContent,
  site as siteContent,
  socialLinks as socialContent,
  skillCategories as skillContent,
} from '@/content/site';
import SectionHeading from '@/components/Common/SectionHeading';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { getSupabasePublicEnvironment } from '@/lib/supabase/env';

const inputClass =
  'w-full rounded-xl border border-border bg-white px-4 py-3.5 text-base text-midnight_text transition-colors placeholder:text-grey/75 focus:border-primary focus-visible:outline-0 dark:border-dark_border dark:bg-darklight dark:text-white dark:focus:border-primary';

type ContactProps = {
  contact: typeof contactContent;
  site: typeof siteContent;
  socialLinks: typeof socialContent;
  skillCategories: typeof skillContent;
};

const Contact = ({ contact, site, socialLinks, skillCategories }: ContactProps) => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const [usedEmailFallback, setUsedEmailFallback] = useState(false);
  const supabaseConfigured = Boolean(getSupabasePublicEnvironment());

  const update = (field: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSendError('');
    setSent(false);
    setSending(true);
    try {
      if (!getSupabasePublicEnvironment()) {
        setUsedEmailFallback(true);
        const subject =
          form.subject || `Prise de contact — ${form.firstName} ${form.lastName}`;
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
        return;
      }

      const { error } = await createSupabaseBrowserClient()
        .from('messages')
        .insert({
          name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        });
      if (error) throw new Error(error.message);
      setUsedEmailFallback(false);
      setSent(true);
      setForm({ firstName: '', lastName: '', email: '', subject: '', message: '' });
    } catch (cause) {
      setSendError(
        cause instanceof Error
          ? cause.message
          : 'Le message n’a pas pu être envoyé. Réessaie ou écris-moi directement.',
      );
    } finally {
      setSending(false);
    }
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
              {skillCategories.length > 0 && (
                <>
                  <p className="pb-4 text-sm font-semibold uppercase tracking-[0.14em] text-white/50">
                    Disponible pour
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {skillCategories.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-full border border-dark_border px-3.5 py-1.5 text-sm text-white/70"
                    >
                      {item.title}
                    </span>
                    ))}
                  </div>
                </>
              )}
              {socialLinks.length > 0 && (
                <div
                  className={`${skillCategories.length > 0 ? 'mt-8' : ''} flex items-center gap-3`}
                >
                  <span className="text-sm font-semibold text-white/50">
                    Retrouvez-moi
                  </span>
                  <div className="flex items-center gap-2">
                    {socialLinks.map((link) => {
                      const isExternal = link.href.startsWith('http');
                      return (
                        <a
                          key={link.label}
                          href={link.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          aria-label={link.label}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white hover:bg-white hover:text-midnight_text"
                        >
                          <Icon icon={link.icon} width="18" height="18" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            className="md:col-span-6"
            data-aos="fade-right"
            data-aos-delay="200"
            data-aos-duration="1000"
          >
            <div className="relative z-10 mx-auto mt-2 max-w-[50rem] rounded-[1.75rem] bg-white px-6 py-8 shadow-deatail_shadow dark:bg-darkmode sm:px-9 sm:py-10">
              <h2 className="mb-2 text-2xl font-bold text-midnight_text dark:text-white">
                Démarrons la conversation
              </h2>
              <p className="mb-6 text-sm text-grey dark:text-white/50">
                {contact.formNote}
              </p>

              <form className="grid w-full grid-cols-1 gap-4" onSubmit={handleSubmit} aria-busy={sending}>
                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="sr-only" htmlFor="contact-first-name">Prénom</label>
                  <input
                    className={inputClass}
                    id="contact-first-name"
                    type="text"
                    name="firstName"
                    placeholder="Prénom"
                    autoComplete="given-name"
                    required
                    value={form.firstName}
                    onChange={update('firstName')}
                  />
                  <label className="sr-only" htmlFor="contact-last-name">Nom</label>
                  <input
                    className={inputClass}
                    id="contact-last-name"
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
                  <label className="sr-only" htmlFor="contact-email">Adresse e-mail</label>
                  <input
                    className={inputClass}
                    id="contact-email"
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
                  <label className="sr-only" htmlFor="contact-subject">Sujet du message</label>
                  <input
                    className={inputClass}
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="Sujet du message"
                    value={form.subject}
                    onChange={update('subject')}
                  />
                </div>

                <div className="w-full">
                  <label className="sr-only" htmlFor="contact-message">Votre message</label>
                  <textarea
                    className={`${inputClass} h-[9.375rem] resize-none`}
                    id="contact-message"
                    name="message"
                    placeholder="Parlez-moi de votre projet"
                    required
                    value={form.message}
                    onChange={update('message')}
                  />
                </div>

                <button
                  className="w-full rounded-full bg-primary py-4 font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
                  type="submit"
                  disabled={sending}
                >
                  {sending ? 'Envoi en cours…' : 'Envoyer le message'}
                </button>

                {sendError && (
                  <p role="alert" className="w-full rounded-lg bg-rose-50 px-3 py-2 text-center text-xs text-rose-700">
                    {sendError}
                  </p>
                )}

                <p className="w-full text-center text-xs text-grey dark:text-white/40" aria-live="polite">
                  {sent
                    ? usedEmailFallback
                      ? 'Votre logiciel de messagerie devrait s’ouvrir avec le message prérempli.'
                      : 'Merci ! Votre message a bien été envoyé.'
                    : supabaseConfigured
                      ? contact.formNote
                      : 'Sans configuration Supabase, votre messagerie s’ouvrira avec le message prérempli.'}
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
