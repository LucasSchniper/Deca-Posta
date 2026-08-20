import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { IconUserCircle, IconCheck } from "../../components/icons/Icons";

function Perfil() {
  const { currentUser } = useAuth();
  const [dni, setDni] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [passwords, setPasswords] = useState({ actual: "", nueva: "" });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="profile-page">
      <h1 className="page-title">Mi perfil</h1>
      <p className="page-subtitle">Tus datos personales y de acceso.</p>

      <form className="panel-form panel-form--centered" onSubmit={handleSubmit}>
        <div className="profile-photo">
          <span className="profile-photo__avatar">
            <IconUserCircle size={64} />
          </span>
          <label className="btn btn--ghost btn--sm" htmlFor="profile-photo-input">
            {photoName || "Cambiar foto"}
          </label>
          <input
            id="profile-photo-input"
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={(e) => setPhotoName(e.target.files?.[0]?.name || "")}
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="perfil-mail">Mail</label>
            <input id="perfil-mail" type="email" value={currentUser.email} disabled />
          </div>
          <div className="form-field">
            <label htmlFor="perfil-dni">DNI</label>
            <input id="perfil-dni" value={dni} onChange={(e) => setDni(e.target.value)} placeholder="00.000.000" />
          </div>
        </div>

        <hr className="panel-divider" />
        <p className="panel__eyebrow">Cambiar contraseña</p>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="perfil-actual">Contraseña actual</label>
            <input
              id="perfil-actual"
              type="password"
              value={passwords.actual}
              onChange={(e) => setPasswords((p) => ({ ...p, actual: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="perfil-nueva">Contraseña nueva</label>
            <input
              id="perfil-nueva"
              type="password"
              value={passwords.nueva}
              onChange={(e) => setPasswords((p) => ({ ...p, nueva: e.target.value }))}
            />
          </div>
        </div>

        <button type="submit" className="btn btn--primary">
          Guardar cambios
        </button>
        {saved && (
          <p className="auth-card__feedback auth-card__feedback--success">
            <IconCheck size={16} /> Cambios guardados.
          </p>
        )}
      </form>
    </div>
  );
}

export default Perfil;
