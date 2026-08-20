import { Link } from "react-router-dom";
import { MOCK_NOTIFICATIONS } from "../../data/mockData";
import { useAuth } from "../../context/AuthContext";
import { IconBell, IconChat, IconEcgUpload, IconShield } from "../../components/icons/Icons";

const ICON_BY_TYPE = {
  resultado: IconEcgUpload,
  chat: IconChat,
  novedad: IconBell,
  solicitud: IconShield,
};

function Notificaciones() {
  const { currentUser, solicitudesPendientes } = useAuth();

  const solicitudNotifs =
    currentUser.role === "administrador"
      ? solicitudesPendientes.map((s) => ({
          id: `sol-${s.id}`,
          tipo: "solicitud",
          texto: `${s.nombre} ${s.apellido} quiere registrarse como médico (matrícula ${
            s.matricula || "sin informar"
          }). Revisá la solicitud para aprobarla o rechazarla.`,
          fecha: s.fecha,
          accion: { to: "/administrador/medicos", label: "Revisar solicitud" },
        }))
      : [];

  const notificaciones = [...solicitudNotifs, ...MOCK_NOTIFICATIONS];

  return (
    <div>
      <h1 className="page-title">Notificaciones</h1>
      <p className="page-subtitle">Resultados, chats y novedades de DECA.</p>

      <div className="notif-list">
        {notificaciones.map((n) => {
          const Icon = ICON_BY_TYPE[n.tipo] || IconBell;
          return (
            <div className={`notif-item ${n.accion ? "notif-item--action" : ""}`} key={n.id}>
              <span className="notif-item__icon">
                <Icon size={18} />
              </span>
              <div>
                <p className="notif-item__text">{n.texto}</p>
                <p className="notif-item__date">{n.fecha}</p>
                {n.accion && (
                  <Link to={n.accion.to} className="notif-item__action">
                    {n.accion.label} →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Notificaciones;
