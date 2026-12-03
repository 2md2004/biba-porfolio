'use client';

import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import type { Database } from '@/lib/supabase/database.types';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { Badge, PageHeader } from '@/components/Admin/ui';

type ContactMessage = Database['public']['Tables']['messages']['Row'];
type MessageStatus = 'unread' | 'read';

const statusLabels: Record<MessageStatus, string> = {
  unread: 'Non lu',
  read: 'Lu',
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    const { data, error: loadError } = await createSupabaseBrowserClient()
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (loadError) throw new Error(loadError.message);
    setMessages(data);
  }, []);

  useEffect(() => {
    let active = true;
    void loadMessages()
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Impossible de charger les messages.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadMessages]);

  const updateStatus = async (id: string, status: MessageStatus) => {
    setError('');
    try {
      const { error: updateError } = await createSupabaseBrowserClient()
        .from('messages')
        .update({ is_read: status === 'read' })
        .eq('id', id);
      if (updateError) throw new Error(updateError.message);
      await loadMessages();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Le statut n’a pas pu être modifié.');
    }
  };

  const deleteMessage = async (id: string) => {
    if (!window.confirm('Supprimer définitivement ce message ?')) return;
    setError('');
    try {
      const { error: deleteError } = await createSupabaseBrowserClient()
        .from('messages')
        .delete()
        .eq('id', id);
      if (deleteError) throw new Error(deleteError.message);
      await loadMessages();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Le message n’a pas pu être supprimé.');
    }
  };

  const unreadCount = messages.filter((message) => !message.is_read).length;

  return (
    <div>
      <PageHeader
        eyebrow="Formulaire public"
        title="Messages"
        description="Consulte et organise les demandes envoyées depuis le formulaire de contact."
      />

      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-border/80 bg-white p-4 shadow-service">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon icon="solar:letter-linear" width={20} height={20} />
        </span>
        <p className="text-sm text-grey">
          <strong className="text-midnight_text">{unreadCount}</strong>{' '}
          message{unreadCount === 1 ? '' : 's'} non lu{unreadCount === 1 ? '' : 's'} ·{' '}
          {messages.length} au total
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-grey">
          <Icon icon="solar:refresh-circle-linear" className="animate-spin text-primary" width={18} height={18} />
          Chargement des messages…
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
          <Icon icon="solar:letter-opened-linear" width={28} height={28} className="mx-auto text-grey/60" />
          <p className="mt-3 text-sm font-semibold text-midnight_text">Aucun message pour le moment.</p>
          <p className="mt-1 text-xs text-grey">Les prochains messages du formulaire apparaîtront ici.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li
              key={message.id}
              className="rounded-2xl border border-border/80 bg-white p-4 shadow-service sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-midnight_text">
                      {message.name}
                    </h2>
                    <Badge tone={message.is_read ? 'slate' : 'blue'}>
                      {statusLabels[message.is_read ? 'read' : 'unread']}
                    </Badge>
                  </div>
                  <a
                    href={`mailto:${message.email}`}
                    className="mt-1 inline-block break-all text-xs font-medium text-primary hover:underline"
                  >
                    {message.email}
                  </a>
                  {message.subject && (
                    <p className="mt-2 text-xs font-semibold text-midnight_text">
                      {message.subject}
                    </p>
                  )}
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-grey">
                    {message.message}
                  </p>
                  <time className="mt-3 block text-[0.68rem] text-grey">
                    {new Intl.DateTimeFormat('fr-FR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(message.created_at))}
                  </time>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <label className="sr-only" htmlFor={`message-status-${message.id}`}>
                    Statut du message de {message.name}
                  </label>
                  <select
                    id={`message-status-${message.id}`}
                    value={message.is_read ? 'read' : 'unread'}
                    onChange={(event) =>
                      void updateStatus(
                        message.id,
                        event.target.value === 'read' ? 'read' : 'unread',
                      )
                    }
                    className="rounded-lg border border-border bg-white px-2.5 py-2 text-xs font-semibold text-midnight_text"
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void deleteMessage(message.id)}
                    aria-label={`Supprimer le message de ${message.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-grey transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Icon icon="solar:trash-bin-trash-linear" width={17} height={17} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
