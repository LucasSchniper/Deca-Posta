import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { MOCK_PACIENTES, MOCK_ANALISIS } from "../../data/mockData";
import { IconSend } from "../../components/icons/Icons";

const DEMO_DOCTOR_EMAIL = "medico@deca.com";

const ESTADO_LABEL = {
  negativo: "Sin hallazgos",
  positivo: "Sugestivo",
  seguimiento: "En seguimiento",
};

function MedicoPacientes() {
  const { currentUser } = useAuth();
  const isDemoDoctor = currentUser.email === DEMO_DOCTOR_EMAIL;
  const pacientes = isDemoDoctor ? MOCK_PACIENTES.filter((p) => p.medicoId === "m1") : [];

  const [expanded, setExpanded] = useState(null);
  const [sentFeedback, setSentFeedback] = useState("");

  const handleSend = (nombre) => {
    setSentFeedback(`Análisis enviado a ${nombre}.`);
    setTimeout(() => setSentFeedback(""), 2500);
  };

  return (
    <div>
      <h1 className="page-title">Mis pacientes</h1>
      <p className="page-subtitle">Pacientes que tenés a cargo y sus análisis.</p>

      {sentFeedback && <p className="auth-card__feedback">{sentFeedback}</p>}

      {pacientes.length === 0 && (
        <p className="empty-state">Todavía no tenés pacientes asignados por el administrador.</p>
      )}

      <div className="patient-list">
        {pacientes.map((p) => {
          const analisis = MOCK_ANALISIS.filter((a) => a.pacienteId === p.id);
          const isOpen = expanded === p.id;
          return (
            <div className="patient-card" key={p.id}>
              <button
                className="patient-card__header"
                onClick={() => setExpanded(isOpen ? null : p.id)}
              >
                <div>
                  <p className="patient-card__name">{p.nombre}</p>
                  <p className="patient-card__meta">DNI {p.dni}</p>
                </div>
                <span className="patient-card__toggle">{isOpen ? "−" : "+"}</span>
              </button>

              {isOpen && (
                <div className="patient-card__body">
                  {analisis.length === 0 && <p className="empty-state">Sin análisis todavía.</p>}
                  {analisis.map((a) => (
                    <div className="analysis-row" key={a.id}>
                      <div>
                        <p className="analysis-row__summary">{a.resumen}</p>
                        <p className="analysis-row__meta">
                          {a.fecha} · {a.hora}
                        </p>
                      </div>
                      <span className={`badge badge--${a.estado}`}>{ESTADO_LABEL[a.estado]}</span>
                    </div>
                  ))}
                  <button className="btn btn--ghost btn--sm" onClick={() => handleSend(p.nombre)}>
                    <IconSend size={15} /> Enviar análisis a paciente
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MedicoPacientes;
