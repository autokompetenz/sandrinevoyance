import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Lock, Plus, Send, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  generateId,
  LIMITS,
  MessageRecord,
  ThreadRecord,
} from '../types/voyance';

interface MessagingSectionProps {
  draftSubject: string;
  onClearDraftSubject: () => void;
}

function formatMessageTime(ts: unknown): string {
  if (!ts || typeof ts !== 'object') return 'À l’instant';
  const maybeToDate = (ts as { toDate?: () => Date }).toDate;
  if (typeof maybeToDate !== 'function') return 'À l’instant';
  const date = maybeToDate.call(ts);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function MessagingSection({
  draftSubject,
  onClearDraftSubject,
}: MessagingSectionProps) {
  const { user, authReady, isAdmin, signingIn, signInWithGoogle } = useAuth();

  const [threads, setThreads] = useState<ThreadRecord[]>([]);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  const [composingNew, setComposingNew] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newFirstMessage, setNewFirstMessage] = useState('');
  const [replyText, setReplyText] = useState('');

  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (draftSubject) {
      if (!isAdmin) {
        setComposingNew(true);
        setNewSubject(draftSubject.slice(0, LIMITS.SUBJECT_MAX));
      } else {
        setComposingNew(false);
      }
      onClearDraftSubject();
    }
  }, [draftSubject, isAdmin, onClearDraftSubject]);

  useEffect(() => {
    if (!authReady || !user) {
      setThreads([]);
      setSelectedThreadId(null);
      return;
    }

    setThreadsLoading(true);
    const path = 'threads';
    const q = isAdmin
      ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50))
      : query(
          collection(db, path),
          where('clientId', '==', user.uid),
          limit(50)
        );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: ThreadRecord[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as ThreadRecord);
        });
        list.sort((a, b) => {
          const tA =
            (a.updatedAt as { toMillis?: () => number } | null)?.toMillis?.() ??
            0;
          const tB =
            (b.updatedAt as { toMillis?: () => number } | null)?.toMillis?.() ??
            0;
          return tB - tA;
        });
        setThreads(list);
        setThreadsLoading(false);

        if (list.length > 0 && !selectedThreadId && !composingNew) {
          setSelectedThreadId(list[0].id);
        }
      },
      (error) => {
        setThreadsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin, selectedThreadId, composingNew]);

  useEffect(() => {
    if (!authReady || !user || !selectedThreadId || composingNew) {
      setMessages([]);
      return;
    }

    setMessagesLoading(true);
    const path = `threads/${selectedThreadId}/messages`;
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: MessageRecord[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as MessageRecord);
        });
        setMessages(list);
        setMessagesLoading(false);
      },
      (error) => {
        setMessagesLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user, selectedThreadId, composingNew]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const activeThread =
    threads.find((t) => t.id === selectedThreadId) || null;

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!user || !user.email || !user.emailVerified) {
      setErrorMsg('Veuillez vous connecter avec un compte Google vérifié.');
      return;
    }

    const subject = newSubject.trim().slice(0, LIMITS.SUBJECT_MAX);
    const body = newFirstMessage.trim().slice(0, LIMITS.MESSAGE_MAX);
    if (!subject || !body) {
      setErrorMsg('Veuillez renseigner un objet et votre message.');
      return;
    }

    const threadId = generateId('thr');
    const messageId = generateId('msg');
    const senderName = (
      user.displayName ||
      user.email.split('@')[0] ||
      'Client'
    )
      .trim()
      .slice(0, LIMITS.DISPLAY_NAME_MAX);

    setSending(true);
    try {
      const batch = writeBatch(db);
      const threadRef = doc(db, 'threads', threadId);
      const msgRef = doc(db, 'threads', threadId, 'messages', messageId);

      batch.set(threadRef, {
        id: threadId,
        clientId: user.uid,
        clientName: senderName,
        clientEmail: user.email.slice(0, 150),
        subject,
        lastMessagePreview: body.slice(0, LIMITS.PREVIEW_MAX),
        lastMessageSenderRole: 'client',
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(msgRef, {
        id: messageId,
        threadId,
        senderId: user.uid,
        senderName,
        senderRole: 'client',
        body,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setNewSubject('');
      setNewFirstMessage('');
      setComposingNew(false);
      setSelectedThreadId(threadId);
    } catch (error) {
      setErrorMsg('Impossible d’envoyer le message pour le moment.');
      handleFirestoreError(error, OperationType.WRITE, `threads/${threadId}`);
    } finally {
      setSending(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!user || !activeThread) return;

    const body = replyText.trim().slice(0, LIMITS.MESSAGE_MAX);
    if (!body) return;

    if (activeThread.status === 'archived' && !isAdmin) {
      setErrorMsg('Cette discussion est archivée. Créez un nouveau message.');
      return;
    }

    const messageId = generateId('msg');
    const senderRole = isAdmin ? 'practitioner' : 'client';
    const senderName = isAdmin
      ? 'Sandrine'
      : (user.displayName || user.email?.split('@')[0] || 'Client')
          .trim()
          .slice(0, LIMITS.DISPLAY_NAME_MAX);

    setSending(true);
    try {
      const batch = writeBatch(db);
      const threadRef = doc(db, 'threads', activeThread.id);
      const msgRef = doc(db, 'threads', activeThread.id, 'messages', messageId);

      batch.update(threadRef, {
        lastMessagePreview: body.slice(0, LIMITS.PREVIEW_MAX),
        lastMessageSenderRole: senderRole,
        updatedAt: serverTimestamp(),
      });

      batch.set(msgRef, {
        id: messageId,
        threadId: activeThread.id,
        senderId: user.uid,
        senderName,
        senderRole,
        body,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setReplyText('');
    } catch (error) {
      setErrorMsg('Erreur lors de l’envoi de votre réponse.');
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `threads/${activeThread.id}/messages/${messageId}`
      );
    } finally {
      setSending(false);
    }
  };

  const handleToggleArchive = async (thread: ThreadRecord) => {
    if (!isAdmin) return;
    const nextStatus = thread.status === 'open' ? 'archived' : 'open';
    try {
      await updateDoc(doc(db, 'threads', thread.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `threads/${thread.id}`);
    }
  };

  return (
    <section
      id="messagerie"
      className="py-20 md:py-24 bg-black text-white border-b border-neutral-800"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-neutral-400 mb-3">
              Messagerie sécurisée · sandrinevoyance.com
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Échanges privés avec Sandrine
            </h2>
          </div>

          <p className="text-xs text-neutral-400 inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span>Accès restreint à votre compte authentifié et à Sandrine</span>
          </p>
        </div>

        {!user ? (
          <div className="bg-neutral-950 border border-neutral-800 p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl text-white mb-2">
                Ouvrez votre espace de messagerie confidentiel
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Posez une question préalable à votre séance, transmettez un
                complément d’information ou recevez votre suivi écrit dans un
                espace strictement privé protégé par authentification.
              </p>
            </div>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-white text-black hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="w-4 h-4" />
              <span>
                {signingIn ? 'Connexion...' : 'Se connecter avec Google'}
              </span>
            </button>
          </div>
        ) : (
          <div className="bg-neutral-950 border border-neutral-800 grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
            {/* Left Sidebar: Threads */}
            <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-800 flex flex-col">
              <div className="p-4 border-b border-neutral-800 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-white">
                  {isAdmin ? 'Boîte de réception' : 'Mes conversations'} (
                  <span className="tabular-nums">{threads.length}</span>)
                </span>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setComposingNew(true);
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-black hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nouveau message</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-neutral-800 overflow-y-auto flex-1 max-h-[480px]">
                {threadsLoading ? (
                  <p className="p-5 text-xs text-neutral-400">
                    Chargement des conversations...
                  </p>
                ) : threads.length === 0 ? (
                  <div className="p-6 text-xs text-neutral-400 leading-relaxed">
                    Aucune conversation pour le moment.{' '}
                    {!isAdmin &&
                      'Cliquez sur « Nouveau message » pour écrire à Sandrine.'}
                  </div>
                ) : (
                  threads.map((thread) => {
                    const active =
                      !composingNew && thread.id === selectedThreadId;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => {
                          setComposingNew(false);
                          setSelectedThreadId(thread.id);
                          setErrorMsg(null);
                        }}
                        className={`w-full text-left p-4 transition-colors duration-150 ${
                          active
                            ? 'bg-neutral-900'
                            : 'bg-neutral-950 hover:bg-neutral-900/60'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="text-sm font-medium text-white truncate">
                            {thread.subject}
                          </span>
                          <span className="text-[11px] text-neutral-400 tabular-nums shrink-0">
                            {thread.status === 'archived' ? 'Archivé' : 'Ouvert'}
                          </span>
                        </div>

                        {isAdmin && (
                          <p className="text-[11px] text-neutral-300 mb-1 truncate">
                            {thread.clientName} · {thread.clientEmail}
                          </p>
                        )}

                        <p className="text-xs text-neutral-400 truncate">
                          {thread.lastMessageSenderRole === 'practitioner'
                            ? 'Sandrine : '
                            : ''}
                          {thread.lastMessagePreview}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Pane: Compose or Active Conversation */}
            <div className="lg:col-span-8 flex flex-col">
              {errorMsg && (
                <div
                  role="alert"
                  className="m-4 p-3 bg-neutral-900 border border-red-800 text-xs text-red-400"
                >
                  {errorMsg}
                </div>
              )}

              {composingNew && !isAdmin ? (
                <form
                  onSubmit={handleCreateThread}
                  className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-5">
                    <div className="flex items-baseline justify-between border-b border-neutral-800 pb-4">
                      <h3 className="font-display text-2xl text-white">
                        Nouveau message confidentiel
                      </h3>
                      {threads.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setComposingNew(false)}
                          className="text-xs text-neutral-400 hover:text-white underline underline-offset-4"
                        >
                          Annuler
                        </button>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="msg-subject"
                          className="text-xs font-medium text-white"
                        >
                          Objet de votre demande
                        </label>
                        <span className="text-[11px] text-neutral-400 tabular-nums">
                          {newSubject.length}/{LIMITS.SUBJECT_MAX}
                        </span>
                      </div>
                      <input
                        id="msg-subject"
                        type="text"
                        required
                        maxLength={LIMITS.SUBJECT_MAX}
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="Ex. Préparation de ma consultation de vendredi"
                        className="w-full px-3.5 py-2.5 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="msg-first-body"
                          className="text-xs font-medium text-white"
                        >
                          Votre message privé
                        </label>
                        <span className="text-[11px] text-neutral-400 tabular-nums">
                          {newFirstMessage.length}/{LIMITS.MESSAGE_MAX}
                        </span>
                      </div>
                      <textarea
                        id="msg-first-body"
                        rows={7}
                        required
                        maxLength={LIMITS.MESSAGE_MAX}
                        value={newFirstMessage}
                        onChange={(e) => setNewFirstMessage(e.target.value)}
                        placeholder="Exposez votre situation ou votre question en toute confidentialité..."
                        className="w-full px-3.5 py-2.5 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                    <span className="text-xs text-neutral-400">
                      Destinataire : Sandrine (sandrinevoyance.com)
                    </span>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white text-black hover:bg-neutral-200 disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{sending ? 'Envoi...' : 'Envoyer le message'}</span>
                    </button>
                  </div>
                </form>
              ) : activeThread ? (
                <div className="flex-1 flex flex-col h-full">
                  <div className="p-4 sm:px-6 border-b border-neutral-800 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl text-white truncate">
                        {activeThread.subject}
                      </h3>
                      <p className="text-xs text-neutral-400">
                        {isAdmin
                          ? `Avec ${activeThread.clientName} (${activeThread.clientEmail})`
                          : 'Fil privé avec Sandrine'}
                      </p>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleToggleArchive(activeThread)}
                        className="px-3 py-1.5 text-xs font-medium border border-neutral-700 text-white hover:border-white transition-colors whitespace-nowrap shrink-0"
                      >
                        {activeThread.status === 'open'
                          ? 'Archiver'
                          : 'Rouvrir'}
                      </button>
                    )}
                  </div>

                  <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[360px] bg-black">
                    {messagesLoading ? (
                      <p className="text-xs text-neutral-400">
                        Chargement des messages...
                      </p>
                    ) : messages.length === 0 ? (
                      <p className="text-xs text-neutral-400">
                        Aucun message dans cette discussion.
                      </p>
                    ) : (
                      messages.map((msg) => {
                        const isMine = msg.senderId === user.uid;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div
                              className={`max-w-[82%] p-4 border text-sm leading-relaxed ${
                                isMine
                                  ? 'bg-white text-black border-white'
                                  : 'bg-neutral-900 text-white border-neutral-800'
                              }`}
                            >
                              <div
                                className={`flex items-center justify-between gap-4 text-[11px] mb-1.5 ${
                                  isMine ? 'text-neutral-600' : 'text-neutral-400'
                                }`}
                              >
                                <span className="font-medium">
                                  {msg.senderRole === 'practitioner'
                                    ? 'Sandrine'
                                    : msg.senderName}
                                </span>
                                <span className="tabular-nums">
                                  {formatMessageTime(msg.createdAt)}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap break-words">
                                {msg.body}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <form
                    onSubmit={handleSendReply}
                    className="p-4 sm:px-6 border-t border-neutral-800 bg-neutral-950 flex items-end gap-3"
                  >
                    <div className="flex-1">
                      <label htmlFor="reply-input" className="sr-only">
                        Votre réponse
                      </label>
                      <textarea
                        id="reply-input"
                        rows={2}
                        maxLength={LIMITS.MESSAGE_MAX}
                        disabled={
                          activeThread.status === 'archived' && !isAdmin
                        }
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={
                          activeThread.status === 'archived' && !isAdmin
                            ? 'Discussion archivée par Sandrine.'
                            : 'Écrire une réponse confidentielle...'
                        }
                        className="w-full px-3.5 py-2 text-sm bg-black text-white border border-neutral-700 focus:border-white focus:outline-none resize-none disabled:opacity-60"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={
                        sending ||
                        !replyText.trim() ||
                        (activeThread.status === 'archived' && !isAdmin)
                      }
                      className="px-4 py-2.5 text-sm font-medium bg-white text-black hover:bg-neutral-200 disabled:opacity-40 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Envoyer</span>
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <p className="font-display text-2xl text-white mb-2">
                    Messagerie confidentielle
                  </p>
                  <p className="text-sm text-neutral-400 max-w-sm mb-5">
                    Sélectionnez une discussion à gauche ou démarrez un nouvel
                    échange privé avec Sandrine.
                  </p>
                  {!isAdmin && (
                    <button
                      type="button"
                      onClick={() => setComposingNew(true)}
                      className="px-5 py-2.5 text-xs font-medium bg-white text-black hover:bg-neutral-200 transition-colors whitespace-nowrap"
                    >
                      Écrire à Sandrine
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
