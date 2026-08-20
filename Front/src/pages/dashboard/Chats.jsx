import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { MOCK_CONTACTS, MOCK_MESSAGES } from "../../data/mockData";
import { IconSend, IconTrash, IconUserCircle } from "../../components/icons/Icons";

const seedThread = (contacto) =>
  MOCK_MESSAGES.map((m, i) =>
    i === MOCK_MESSAGES.length - 1 ? { ...m, text: contacto.ultimo } : m
  );

function Chats() {
  const { currentUser } = useAuth();
  const contacts = MOCK_CONTACTS[currentUser.role] || [];
  const [activeId, setActiveId] = useState(contacts[0]?.id || null);
  const [threads, setThreads] = useState(() =>
    Object.fromEntries(contacts.map((c) => [c.id, seedThread(c)]))
  );
  const [draft, setDraft] = useState("");

  const active = contacts.find((c) => c.id === activeId);
  const messages = threads[activeId] || [];

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeId) return;
    setThreads((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] || []), { id: Date.now(), from: "me", text: draft.trim() }],
    }));
    setDraft("");
  };

  const handleDelete = (id) =>
    setThreads((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] || []).map((m) =>
        m.id === id && m.from === "me" ? { ...m, deleted: true } : m
      ),
    }));

  if (contacts.length === 0) {
    return (
      <div>
        <h1 className="page-title">Chats</h1>
        <p className="empty-state">Todavía no tenés contactos disponibles.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Chats</h1>
      <div className="chat-layout">
        <div className="chat-contacts">
          {contacts.map((c) => (
            <button
              key={c.id}
              className={`chat-contact ${c.id === activeId ? "is-active" : ""}`}
              onClick={() => setActiveId(c.id)}
            >
              <IconUserCircle size={30} />
              <div className="chat-contact__info">
                <p className="chat-contact__name">{c.nombre}</p>
                <p className="chat-contact__preview">{c.ultimo}</p>
              </div>
              <span className="chat-contact__time">{c.hora}</span>
            </button>
          ))}
        </div>

        <div className="chat-thread">
          {active && (
            <>
              <div className="chat-thread__header">
                <IconUserCircle size={26} />
                <p>{active.nombre}</p>
              </div>
              <div className="chat-thread__messages">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`chat-bubble chat-bubble--${m.from} ${
                      m.deleted ? "chat-bubble--deleted" : ""
                    }`}
                  >
                    {m.deleted ? (
                      <p className="chat-bubble__removed">
                        <IconTrash size={12} />
                        {m.from === "me" ? "Eliminaste este mensaje" : "Mensaje eliminado"}
                      </p>
                    ) : (
                      <p>{m.text}</p>
                    )}
                    {m.from === "me" && !m.deleted && (
                      <button
                        className="chat-bubble__delete"
                        aria-label="Eliminar mensaje"
                        onClick={() => handleDelete(m.id)}
                      >
                        <IconTrash size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <form className="chat-thread__composer" onSubmit={handleSend}>
                <label htmlFor="chat-draft" className="visually-hidden">
                  Escribir mensaje
                </label>
                <input
                  id="chat-draft"
                  placeholder="Escribí un mensaje…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button type="submit" className="icon-btn icon-btn--primary" aria-label="Enviar">
                  <IconSend size={17} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chats;
