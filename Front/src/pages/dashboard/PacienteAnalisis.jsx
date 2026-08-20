import { useAuth } from "../../context/AuthContext";
import { MOCK_ANALISIS } from "../../data/mockData";

const DEMO_PATIENT_EMAIL = "paciente@deca.com";

const ESTADO_LABEL = {
  negativo: "Sin hallazgos",
  positivo: "Sugestivo",
  seguimiento: "En seguimiento",
};

const fechaCorta = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
};

function PacienteAnalisis() {
  const { currentUser } = useAuth();
  const isDemoPatient = currentUser.email === DEMO_PATIENT_EMAIL;
  const analisis = isDemoPatient ? MOCK_ANALISIS.filter((a) => a.pacienteId === "p1") : [];

  return (
    <div>
      <h1 className="page-title">Mis análisis</h1>
      <p className="page-subtitle">Historial de electrocardiogramas analizados por tu médico.</p>

      {analisis.length === 0 && <p className="empty-state">Todavía no tenés análisis cargados.</p>}

      {analisis.length > 0 && (
        <div className="results-table analysis-table">
          <div className="results-table__row analysis-table__row results-table__row--head">
            <span>Fecha</span>
            <span>Hora</span>
            <span className="analysis-table__result-head">Resultado</span>
          </div>
          {analisis.map((a) => (
            <div className="results-table__row analysis-table__row" key={a.id}>
              <span className="analysis-table__date">{fechaCorta(a.fecha)}</span>
              <span className="analysis-table__time">{a.hora}hs</span>
              <span
                className="result-bar"
                role="img"
                aria-label={`${a.resultado}% · ${ESTADO_LABEL[a.estado]}`}
                title={a.resumen}
              >
                <span className="result-bar__fill" style={{ width: `${a.resultado}%` }} />
              </span>
              <span className="analysis-table__value">{a.resultado}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PacienteAnalisis;
