import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  normalizeSignup,
  summarizeErrors,
  validateSignup,
} from "../utils/signupValidation";

const USERS_KEY = "deca_users";
const SESSION_KEY = "deca_session";
const REQUESTS_KEY = "deca_solicitudes_medico";

const SEED_USERS = [
  {
    email: "admin@deca.com",
    password: "deca123",
    role: "administrador",
    nombre: "Admin",
    apellido: "DECA",
    estado: "aprobado",
  },
  {
    email: "medico@deca.com",
    password: "deca123",
    role: "medico",
    nombre: "Laura",
    apellido: "Gómez",
    matricula: "MP-10234",
    estado: "aprobado",
  },
  {
    email: "paciente@deca.com",
    password: "deca123",
    role: "paciente",
    nombre: "Marcos",
    apellido: "Ibáñez",
    dni: "34221098",
    obraSocial: "OSDE",
    credencial: "620100123456",
    estado: "aprobado",
  },
  {
    email: "nuevo.medico@deca.com",
    password: "deca123",
    role: "medico",
    nombre: "Diego",
    apellido: "Sarmiento",
    matricula: "MP-45120",
    estado: "pendiente",
  },
];

const SEED_REQUESTS = [
  {
    id: "sol-demo-1",
    email: "nuevo.medico@deca.com",
    nombre: "Diego",
    apellido: "Sarmiento",
    matricula: "MP-45120",
    estado: "pendiente",
    fecha: "2026-08-10",
  },
];

function loadStored(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(key, JSON.stringify(seed));
  } catch {}
  return seed;
}

const loadUsers = () =>
  loadStored(USERS_KEY, SEED_USERS).map((u) => ({ ...u, estado: u.estado || "aprobado" }));

const loadRequests = () => loadStored(REQUESTS_KEY, SEED_REQUESTS);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const hoy = () => new Date().toISOString().slice(0, 10);

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [currentUser, setCurrentUser] = useState(loadSession);
  const [solicitudesMedicos, setSolicitudesMedicos] = useState(loadRequests);
  const [pendingAuth, setPendingAuth] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {}
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(solicitudesMedicos));
    } catch {}
  }, [solicitudesMedicos]);

  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
  }, [currentUser]);

  const signUp = (form) => {
    const validation = validateSignup(form);
    if (!validation.ok) {
      return { ok: false, error: summarizeErrors(validation), errors: validation.errors };
    }

    const newUser = normalizeSignup(form);
    const exists = users.some((u) => u.email.toLowerCase() === newUser.email);
    if (exists) {
      return {
        ok: false,
        error: "Ya existe una cuenta con ese mail.",
        errors: { email: "Ya existe una cuenta con ese mail." },
      };
    }

    const esMedico = newUser.role === "medico";
    setUsers((prev) => [...prev, { ...newUser, estado: esMedico ? "pendiente" : "aprobado" }]);

    if (esMedico) {
      setSolicitudesMedicos((prev) => [
        {
          id: `sol-${Date.now()}`,
          email: newUser.email,
          nombre: newUser.nombre,
          apellido: newUser.apellido,
          matricula: newUser.matricula,
          estado: "pendiente",
          fecha: hoy(),
        },
        ...prev,
      ]);
      return { ok: true, pendingApproval: true };
    }

    setPendingAuth({
      mode: "signup",
      email: newUser.email,
      role: newUser.role,
      nombre: newUser.nombre,
      apellido: newUser.apellido,
    });
    return { ok: true };
  };

  const login = ({ email, password }) => {
    const user = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, error: "Mail o contraseña incorrectos." };

    if (user.estado === "pendiente") {
      return {
        ok: false,
        error:
          "Tu registro como médico está esperando la aprobación del administrador. Te avisamos por mail cuando esté listo.",
      };
    }
    if (user.estado === "rechazado") {
      return {
        ok: false,
        error:
          "El administrador no validó tu registro como médico. Escribinos a deca@gmail.com si creés que es un error.",
      };
    }

    setPendingAuth({
      mode: "login",
      email: user.email,
      role: user.role,
      nombre: user.nombre,
      apellido: user.apellido,
    });
    return { ok: true };
  };

  const confirmCode = (code) => {
    if (!pendingAuth) return { ok: false, error: "No hay una verificación en curso." };
    if (!code || code.trim().length < 4) {
      return { ok: false, error: "Ingresá el código de 4 a 6 dígitos que te enviamos." };
    }
    const session = {
      email: pendingAuth.email,
      role: pendingAuth.role,
      nombre: pendingAuth.nombre,
      apellido: pendingAuth.apellido,
    };
    setCurrentUser(session);
    setPendingAuth(null);
    return { ok: true, role: session.role };
  };

  const logout = () => {
    setCurrentUser(null);
    setPendingAuth(null);
  };

  const resolverSolicitud = (id, estado) => {
    const solicitud = solicitudesMedicos.find((s) => s.id === id);
    if (!solicitud) return;
    setSolicitudesMedicos((prev) =>
      prev.map((s) => (s.id === id ? { ...s, estado, resueltaEl: hoy() } : s))
    );
    setUsers((prev) => prev.map((u) => (u.email === solicitud.email ? { ...u, estado } : u)));
  };

  const aprobarMedico = (id) => resolverSolicitud(id, "aprobado");
  const rechazarMedico = (id) => resolverSolicitud(id, "rechazado");

  const solicitudesPendientes = useMemo(
    () => solicitudesMedicos.filter((s) => s.estado === "pendiente"),
    [solicitudesMedicos]
  );

  const value = useMemo(
    () => ({
      currentUser,
      pendingAuth,
      signUp,
      login,
      confirmCode,
      logout,
      users,
      solicitudesMedicos,
      solicitudesPendientes,
      aprobarMedico,
      rechazarMedico,
    }),
    [currentUser, pendingAuth, users, solicitudesMedicos, solicitudesPendientes]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
