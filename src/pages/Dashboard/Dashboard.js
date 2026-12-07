
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  CalendarDays,
  DollarSign,
  Activity,
  Plus,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Settings,
  Star,
  Clock,
  MoreHorizontal,
  Stethoscope,
  CalendarCheck,
  Sparkles,
} from "lucide-react";

import { STYLE_ROOT } from "@/styles/styleGeneric";
import ButtonGeneric from "@/components/Common/Button/ButtonGeneric";
import GenericModal from "@/components/Common/Modal/GenericModal";
import AppointmentForm from "@/components/Calendar/AppointmentForm";
import { getDashboardData } from "@/services/dashboard/DashboardService";
import { calendarService } from "@/services/calendar/CalendarService2026";
import { showToast } from "@/utils/showToast";

/* =========================================================
   TIPOS Y CONFIGURACIÓN
   ========================================================= */

const CARD_PALETTES = [
  { color: "#168F8A", background: "#E0F5F2", border: "#B7E9E2" },
  { color: "#B7791F", background: "#FFF2D9", border: "#F8DFA8" },
  { color: "#805AD5", background: "#F0EAFE", border: "#DED0FC" },
  { color: "#D65D76", background: "#FCE8ED", border: "#F7C6D2" },
  { color: "#3182CE", background: "#E3F1FD", border: "#BBDCF9" },
  { color: "#4C956C", background: "#E7F5E9", border: "#C7E9CE" },
];

const LEGEND_COLORS = [
  "#5CCBC4",
  "#F18491",
  "#F4CA75",
  "#B49AEF",
  "#75BCEB",
  "#A9D9A1",
];

const DEFAULT_LEGEND_ITEMS = [
  { name: "Limpieza", color: "#5CCBC4" },
  { name: "Extracción", color: "#F18491" },
  { name: "Endodoncia", color: "#F4CA75" },
  { name: "Ortodoncia", color: "#B49AEF" },
  { name: "Blanqueamiento", color: "#75BCEB" },
  { name: "Obturación", color: "#A9D9A1" },
];

const STATUS_LABELS = {
  CONFIRMED: "Confirmada",
  SCHEDULED: "Pendiente",
  IN_PROGRESS: "En consulta",
  COMPLETED: "Completada",
  NO_SHOW: "No asistió",
  CANCELLED: "Cancelada",
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const formatPercentChange = (current, previous) => {
  if (previous === 0) {
    return current > 0 ? "+100%" : "0%";
  }
  const diff = Math.round(((current - previous) / previous) * 100);
  return diff > 0 ? `+${diff}%` : `${diff}%`;
};

const buildSparkline = (values = []) => {
  if (!values.length) return [20, 20, 20, 20, 20, 20, 20];
  const max = Math.max(...values, 1);
  return values.map((val) => Math.max(15, Math.min(95, Math.round((val / max) * 85) + 10)));
};

const getPaletteForText = (text = "", fallbackIndex = 0) => {
  const lower = text.toLowerCase();
  if (lower.includes("limpieza")) return CARD_PALETTES[0];
  if (lower.includes("extrac")) return CARD_PALETTES[3];
  if (lower.includes("endodon")) return CARD_PALETTES[1];
  if (lower.includes("ortodon")) return CARD_PALETTES[2];
  if (lower.includes("blanque")) return CARD_PALETTES[4];
  if (lower.includes("obtur")) return CARD_PALETTES[5];
  return CARD_PALETTES[fallbackIndex % CARD_PALETTES.length];
};

/* =========================================================
   CONFIGURACIÓN DEL CALENDARIO
   ========================================================= */

const DAYS = [
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
  "Dom",
];

const START_HOUR = 9;
const END_HOUR = 18;
const HOUR_HEIGHT = 76;
const TIME_COLUMN_WIDTH = 66;

const getMonday = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  result.setDate(result.getDate() + difference);

  return result;
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const formatDate = (date) =>
  date.toLocaleDateString("es-BO", {
    day: "numeric",
    month: "short",
  });

const formatMonth = (date) =>
  date.toLocaleDateString("es-BO", {
    month: "long",
    year: "numeric",
  });

const formatTime = (time) => time;

const getMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const isSameDay = (date1, date2) =>
  date1.getFullYear() === date2.getFullYear() &&
  date1.getMonth() === date2.getMonth() &&
  date1.getDate() === date2.getDate();

/* =========================================================
   COMPONENTES REUTILIZABLES
   ========================================================= */

/**
 * Mini gráfica decorativa de las tarjetas KPI.
 */
const MiniChart = ({ values, color }) => (
  <svg
    viewBox="0 0 100 45"
    className="h-10 w-20 overflow-visible"
    preserveAspectRatio="none"
  >
    <polyline
      points={values
        .map((value, index) => {
          const x = (index / (values.length - 1)) * 100;
          const y = 42 - (value / 100) * 38;
          return `${x},${y}`;
        })
        .join(" ")}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Tarjeta de indicador.
 */
const MetricCard = ({ metric, index }) => {
  const Icon = metric.icon;

  const colors = [
    "#159A94",
    "#3B82D0",
    "#4CAF68",
    "#9264D9",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${metric.background}`}>
          <Icon className={`h-5 w-5 ${metric.color}`} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-slate-500">
            {metric.title}
          </p>

          <h3 className="mt-1 truncate text-xl font-extrabold tracking-tight text-[#123B50]">
            {metric.value}
          </h3>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-emerald-600">
            {metric.percentage}
          </span>
          <p className="mt-0.5 text-[10px] text-slate-400">
            {metric.description}
          </p>
        </div>

        <MiniChart values={metric.chart} color={colors[index]} />
      </div>
    </motion.div>
  );
};

/**
 * Avatar con iniciales.
 */
const Avatar = ({ initials, color = "bg-teal-100 text-teal-700", size = "h-9 w-9" }) => (
  <div className={`flex shrink-0 items-center justify-center rounded-full text-xs font-bold ${size} ${color}`}>
    {initials}
  </div>
);

/**
 * Tarjeta de cita del calendario.
 */
const AppointmentCard = ({ appointment, onClick }) => {
  const minStart = START_HOUR * 60;
  const maxStart = END_HOUR * 60;
  const rawMinutes = getMinutes(appointment.startTime);
  const clampedStart = Math.max(minStart, Math.min(maxStart, rawMinutes));
  const top = ((clampedStart - minStart) / 60) * HOUR_HEIGHT;

  const duration = Math.max(30, Number(appointment.duration || 30));
  const maxAvailableHeight = (END_HOUR + 1) * HOUR_HEIGHT - START_HOUR * HOUR_HEIGHT - top;
  const height = Math.min((duration / 60) * HOUR_HEIGHT, Math.max(38, maxAvailableHeight));

  return (
    <motion.button
      type="button"
      onClick={() => onClick(appointment)}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.025, zIndex: 20 }}
      transition={{ duration: 0.15 }}
      title={`${appointment.patient} - ${appointment.treatment} - ${appointment.startTime}`}
      className="absolute left-1 right-1 z-10 overflow-hidden rounded-lg border p-2 text-left shadow-sm transition-shadow hover:shadow-md"
      style={{
        top: `${top + 3}px`,
        height: `${height - 6}px`,
        backgroundColor: appointment.background,
        borderColor: appointment.border,
        color: appointment.color,
      }}
    >
      <p className="text-[9px] font-bold sm:text-[10px]">
        {formatTime(appointment.startTime)}
      </p>

      <div className="mt-1 flex items-center gap-1.5">
        <div className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 text-[9px] font-bold sm:flex">
          {appointment.initials}
        </div>

        <div className="min-w-0">
          <p className="truncate text-[9px] font-bold leading-tight sm:text-[10px]">
            {appointment.patient}
          </p>

          {height >= 65 && (
            <p className="mt-1 line-clamp-2 text-[8px] leading-tight opacity-80 sm:text-[9px]">
              {appointment.treatment}
            </p>
          )}
        </div>
      </div>
    </motion.button>
  );
};

/**
 * Panel lateral de odontólogos.
 */
const TopDentists = ({ dentists = [] }) => (
  <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-sm font-bold text-[#123B50]">
        Mejores odontólogos
      </h3>

      <span className="text-xs font-semibold text-teal-600">
        Equipo
      </span>
    </div>

    <div className="space-y-4">
      {dentists.map((dentist) => (
        <div key={dentist.id} className="flex items-center gap-2.5">
          <Avatar
            initials={dentist.initials}
            color={dentist.color}
            size="h-9 w-9"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-700">
              {dentist.name}
            </p>

            <p className="truncate text-[10px] text-slate-400">
              {dentist.specialty}
            </p>
          </div>

          <span className="flex items-center gap-1 rounded-lg bg-teal-50 px-2 py-1 text-[10px] font-bold text-teal-700">
            <Star size={11} fill="currentColor" />
            {dentist.rating}
          </span>
        </div>
      ))}
    </div>
  </section>
);

/**
 * Panel lateral de próximas citas.
 */
const UpcomingAppointments = ({ upcoming = [], loading = false, onSelectAppointment, onViewAll }) => {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#123B50]">
          Próximas citas
        </h3>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-teal-600 hover:text-teal-800"
        >
          Ver todas
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <p className="text-xs text-slate-400">Cargando citas...</p>
        ) : upcoming.length === 0 ? (
          <p className="text-xs text-slate-400">No hay próximas citas programadas.</p>
        ) : (
          upcoming.map((appointment) => (
            <button
              type="button"
              key={appointment.id}
              onClick={() => onSelectAppointment(appointment)}
              className="flex w-full items-center gap-2.5 rounded-xl text-left transition hover:bg-slate-50"
            >
              <Avatar
                initials={appointment.initials}
                size="h-9 w-9"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-700">
                  {appointment.patient}
                </p>

                <p className="truncate text-[10px] text-slate-400">
                  {appointment.treatment}
                </p>

                <p className="mt-1 text-[10px] font-medium text-slate-500">
                  {appointment.dayLabel} · {appointment.startTime}
                </p>
              </div>

              <CalendarCheck
                size={17}
                className="shrink-0 text-teal-500"
              />
            </button>
          ))
        )}
      </div>
    </section>
  );
};

/* =========================================================
   DASHBOARD PRINCIPAL
   ========================================================= */

const Dashboard = () => {
  const navigate = useNavigate();
  const [currentWeek, setCurrentWeek] = useState(() => getMonday(new Date()));
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dashboardState, setDashboardState] = useState({
    appointments: [],
    patients: [],
    movements: [],
    odontogramTreatments: [],
    treatmentTypes: [],
    dentists: [],
  });

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newAppt, setNewAppt] = useState({
    patientId: "",
    date: new Date().toISOString().split("T")[0],
    time: "09:00",
    durationMinutes: 30,
    description: "",
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDashboardData();
      if (res?.code === 200 && res.content) {
        setDashboardState(res.content);
      }
    } catch (error) {
      console.error("Error cargando dashboard:", error);
      showToast("Error", "No se pudo cargar la información del dashboard.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const today = new Date();

  const weekDays = useMemo(
    () =>
      DAYS.map((name, index) => ({
        name,
        date: addDays(currentWeek, index),
      })),
    [currentWeek]
  );

  const patientMap = useMemo(() => {
    const map = new Map();
    dashboardState.patients.forEach((p) => {
      map.set(String(p.id), p);
    });
    return map;
  }, [dashboardState.patients]);

  const dentistMap = useMemo(() => {
    const map = new Map();
    dashboardState.dentists.forEach((d) => {
      map.set(String(d.id), d);
    });
    return map;
  }, [dashboardState.dentists]);

  const mappedAppointments = useMemo(() => {
    return dashboardState.appointments
      .filter((appt) => appt.status !== "CANCELLED")
      .map((appt, index) => {
        const dateObj = new Date(appt.date);
        const patientRecord = patientMap.get(String(appt.patientId));
        const patientName = patientRecord
          ? [patientRecord.name, patientRecord.first_surname, patientRecord.second_surname]
              .filter(Boolean)
              .join(" ")
          : `Paciente #${appt.patientId}`;

        const dentistRecord = dentistMap.get(String(appt.dentistId));
        const dentistName = dentistRecord?.name || (appt.dentistId ? `Odontólogo #${appt.dentistId}` : "Sin asignar");

        const hours = String(dateObj.getHours()).padStart(2, "0");
        const mins = String(dateObj.getMinutes()).padStart(2, "0");
        const startTime = Number.isNaN(dateObj.getTime()) ? "09:00" : `${hours}:${mins}`;
        const treatment = appt.description || "Consulta odontológica";
        const palette = getPaletteForText(treatment, index);
        const jsDay = dateObj.getDay();
        const dayOfWeekIndex = jsDay === 0 ? 6 : jsDay - 1;

        return {
          id: appt.id,
          dateObj,
          day: dayOfWeekIndex,
          dayLabel: Number.isNaN(dateObj.getTime())
            ? ""
            : `${DAYS[dayOfWeekIndex]} ${dateObj.getDate()}`,
          patient: patientName || "Paciente sin nombre",
          treatment,
          dentist: dentistName,
          startTime,
          duration: Number(appt.durationMinutes || 30),
          status: STATUS_LABELS[appt.status] || appt.status || "Pendiente",
          color: palette.color,
          background: palette.background,
          border: palette.border,
          initials: getInitials(patientName),
        };
      });
  }, [dashboardState.appointments, patientMap, dentistMap]);

  const weekAppointments = useMemo(() => {
    return mappedAppointments
      .map((appt) => {
        const dayIndex = weekDays.findIndex((wd) => isSameDay(wd.date, appt.dateObj));
        if (dayIndex === -1) return null;
        return { ...appt, day: dayIndex };
      })
      .filter(Boolean);
  }, [mappedAppointments, weekDays]);

  const selectedWeekAppointments = useMemo(() => {
    if (!search.trim()) return weekAppointments;
    const value = search.toLowerCase();
    return weekAppointments.filter(
      (appointment) =>
        appointment.patient.toLowerCase().includes(value) ||
        appointment.treatment.toLowerCase().includes(value) ||
        appointment.dentist.toLowerCase().includes(value)
    );
  }, [weekAppointments, search]);

  const upcomingAppointments = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return mappedAppointments
      .filter((appt) => !Number.isNaN(appt.dateObj.getTime()) && appt.dateObj >= startOfToday)
      .sort((a, b) => a.dateObj - b.dateObj)
      .slice(0, 4);
  }, [mappedAppointments]);

  const todayAppointmentsCount = useMemo(() => {
    return mappedAppointments.filter((appt) => isSameDay(appt.dateObj, today)).length;
  }, [mappedAppointments, today]);

  const metrics = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevMonth = prevMonthDate.getMonth();
    const prevMonthYear = prevMonthDate.getFullYear();

    const prevWeekDays = Array.from({ length: 7 }, (_, i) =>
      addDays(currentWeek, i - 7)
    );
    const prevWeekAppointmentsCount = mappedAppointments.filter((appt) =>
      prevWeekDays.some((d) => isSameDay(d, appt.dateObj))
    ).length;

    const dailyWeekCounts = weekDays.map(
      (wd) => weekAppointments.filter((a) => isSameDay(wd.date, a.dateObj)).length
    );

    const isSameMonthYear = (dateStr, month, year) => {
      if (!dateStr) return false;
      const d = new Date(dateStr);
      return !Number.isNaN(d.getTime()) && d.getMonth() === month && d.getFullYear() === year;
    };

    const last7Days = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));

    // Pacientes nuevos
    const newPatientsCurrentMonth = dashboardState.patients.filter((p) =>
      isSameMonthYear(p.created_at, currentMonth, currentYear)
    ).length;
    const newPatientsPrevMonth = dashboardState.patients.filter((p) =>
      isSameMonthYear(p.created_at, prevMonth, prevMonthYear)
    ).length;
    const patientsSpark = last7Days.map((dayDate) =>
      dashboardState.patients.filter((p) => p.created_at && isSameDay(new Date(p.created_at), dayDate)).length
    );

    // Ingresos (movements.amount_paid)
    const incomeCurrentMonth = dashboardState.movements
      .filter((m) => isSameMonthYear(m.created_at, currentMonth, currentYear))
      .reduce((acc, m) => acc + Number(m.amount_paid || 0), 0);
    const incomePrevMonth = dashboardState.movements
      .filter((m) => isSameMonthYear(m.created_at, prevMonth, prevMonthYear))
      .reduce((acc, m) => acc + Number(m.amount_paid || 0), 0);
    const incomeSpark = last7Days.map((dayDate) =>
      dashboardState.movements
        .filter((m) => m.created_at && isSameDay(new Date(m.created_at), dayDate))
        .reduce((acc, m) => acc + Number(m.amount_paid || 0), 0)
    );

    // Tratamientos (odontogram_treatments)
    const treatmentsCurrentMonth = dashboardState.odontogramTreatments
      .filter((t) => isSameMonthYear(t.created_at, currentMonth, currentYear))
      .reduce((acc, t) => acc + Number(t.quantity || 1), 0);
    const treatmentsPrevMonth = dashboardState.odontogramTreatments
      .filter((t) => isSameMonthYear(t.created_at, prevMonth, prevMonthYear))
      .reduce((acc, t) => acc + Number(t.quantity || 1), 0);
    const treatmentsSpark = last7Days.map((dayDate) =>
      dashboardState.odontogramTreatments
        .filter((t) => t.created_at && isSameDay(new Date(t.created_at), dayDate))
        .reduce((acc, t) => acc + Number(t.quantity || 1), 0)
    );

    return [
      {
        title: "Total de citas",
        value: String(mappedAppointments.length),
        percentage: formatPercentChange(weekAppointments.length, prevWeekAppointmentsCount),
        description: "vs. semana anterior",
        icon: CalendarDays,
        color: "text-teal-600",
        background: "bg-teal-50",
        chart: buildSparkline(dailyWeekCounts),
      },
      {
        title: "Nuevos pacientes",
        value: String(newPatientsCurrentMonth),
        percentage: formatPercentChange(newPatientsCurrentMonth, newPatientsPrevMonth),
        description: "vs. mes anterior",
        icon: Users,
        color: "text-blue-600",
        background: "bg-blue-50",
        chart: buildSparkline(patientsSpark),
      },
      {
        title: "Ingresos",
        value: `Bs ${incomeCurrentMonth.toLocaleString("es-BO", {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })}`,
        percentage: formatPercentChange(incomeCurrentMonth, incomePrevMonth),
        description: "vs. mes anterior",
        icon: DollarSign,
        color: "text-emerald-600",
        background: "bg-emerald-50",
        chart: buildSparkline(incomeSpark),
      },
      {
        title: "Tratamientos",
        value: String(treatmentsCurrentMonth),
        percentage: formatPercentChange(treatmentsCurrentMonth, treatmentsPrevMonth),
        description: "vs. mes anterior",
        icon: Activity,
        color: "text-violet-600",
        background: "bg-violet-50",
        chart: buildSparkline(treatmentsSpark),
      },
    ];
  }, [
    currentWeek,
    weekDays,
    weekAppointments,
    mappedAppointments,
    dashboardState.patients,
    dashboardState.movements,
    dashboardState.odontogramTreatments,
  ]);

  const legendItems = useMemo(() => {
    if (!dashboardState.treatmentTypes.length) {
      return DEFAULT_LEGEND_ITEMS;
    }
    return dashboardState.treatmentTypes.slice(0, 6).map((item, idx) => ({
      name: item.name,
      color: LEGEND_COLORS[idx % LEGEND_COLORS.length],
    }));
  }, [dashboardState.treatmentTypes]);

  const goToPreviousWeek = () => {
    setCurrentWeek((previous) => addDays(previous, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeek((previous) => addDays(previous, 7));
  };

  const goToToday = () => {
    setCurrentWeek(getMonday(new Date()));
  };

  const changeSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleOpenNewAppointment = () => {
    setNewAppt({
      patientId: "",
      date: new Date().toISOString().split("T")[0],
      time: "09:00",
      durationMinutes: 30,
      description: "",
    });
    setIsNewModalOpen(true);
  };

  const handleSaveAppointment = async () => {
    if (!newAppt.patientId || !newAppt.date || !newAppt.time || !newAppt.description.trim()) {
      showToast("Campos incompletos", "Completa todos los campos de la cita.", "error");
      return;
    }

    const appointmentDate = new Date(`${newAppt.date}T${newAppt.time}:00`);
    if (Number.isNaN(appointmentDate.getTime())) {
      showToast("Error", "Fecha u hora inválida.", "error");
      return;
    }

    const result = await calendarService.saveAppointment({
      patientId: newAppt.patientId,
      date: appointmentDate.toISOString(),
      description: newAppt.description.trim(),
      durationMinutes: Number(newAppt.durationMinutes || 30),
      dentistId: dashboardState.dentists[0]?.id || 1,
      status: "SCHEDULED",
    });

    if (result.code === 201 || result.code === 200) {
      showToast("Cita agendada", "La cita fue registrada correctamente.", "success");
      setIsNewModalOpen(false);
      await loadDashboard();
    } else {
      showToast("Error", result.message || "No se pudo guardar la cita.", "error");
    }
  };

  const weekLabel = formatMonth(currentWeek);

  const closeModal = () => setSelectedAppointment(null);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F4F7FA] font-sans">

      {/* =====================================================
          ENCABEZADO
          ===================================================== */}

      <header className={`mb-4 flex flex-shrink-0 flex-col gap-4 border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between md:px-7 ${STYLE_ROOT.roundedPanelMain}`}>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#123B50] sm:text-2xl">
            Dashboard
          </h1>

          <p className="mt-1 text-xs text-slate-400">
            Bienvenido nuevamente a Thiara Arte Dental 👋
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={changeSearch}
              placeholder="Buscar pacientes, citas..."
              className="w-full rounded-xl border border-slate-100 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-teal-300 focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => navigate("/calendar")}
            className="relative rounded-xl border border-slate-100 p-2.5 text-slate-500 transition hover:bg-slate-50"
            aria-label="Notificaciones"
          >
            <Bell size={19} />

            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
              {todayAppointmentsCount}
            </span>
          </button>
          <ButtonGeneric
            type="button"
            variant="buttonFormBlueBlack"
            onClick={handleOpenNewAppointment}
          >
            <Plus size={16} /> Nueva cita
          </ButtonGeneric>
        </div>
      </header>

      {/* =====================================================
          CONTENIDO PRINCIPAL
          ===================================================== */}

      <main className={`flex min-h-0 flex-1 flex-col overflow-hidden border border-slate-100 bg-[#F8FAFC] shadow-sm ${STYLE_ROOT.roundedPanelMain}`}>

        <div className="custom-scrollbar flex-1 overflow-y-auto p-3 sm:p-5 md:p-6">

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-[1700px] space-y-5"
          >

            {/* =================================================
                TARJETAS KPI
                ================================================= */}

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric, index) => (
                <MetricCard
                  key={metric.title}
                  metric={metric}
                  index={index}
                />
              ))}
            </section>

            {/* =================================================
                CALENDARIO + PANEL LATERAL
                ================================================= */}

            <section className="grid grid-cols-1 items-start gap-4 2xl:grid-cols-12">

              {/* CALENDARIO SEMANAL */}

              <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm 2xl:col-span-9">

                {/* CABECERA DEL CALENDARIO */}

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <h2 className="text-base font-bold text-[#123B50] sm:text-lg">
                      Agenda semanal
                    </h2>

                    <p className="mt-1 text-xs capitalize text-slate-400">
                      {weekLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">

                    <div className="flex items-center rounded-xl border border-slate-200 p-1">
                      <button
                        type="button"
                        onClick={goToPreviousWeek}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
                        aria-label="Semana anterior"
                      >
                        <ChevronLeft size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={goToNextWeek}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
                        aria-label="Semana siguiente"
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={goToToday}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Hoy
                    </button>

                    <button
                      type="button"
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                      aria-label="Configuración del calendario"
                    >
                      <Settings size={16} />
                    </button>
                  </div>
                </div>

                {/* CALENDARIO */}

                <div className="custom-scrollbar overflow-x-auto">

                  <div className="min-w-[760px]">

                    {/* ENCABEZADOS DE LOS DÍAS */}

                    <div
                      className="grid border-b border-slate-100"
                      style={{
                        gridTemplateColumns: `${TIME_COLUMN_WIDTH}px repeat(7, minmax(0, 1fr))`,
                      }}
                    >
                      <div className="flex items-center justify-center pb-3 text-[10px] font-medium text-slate-400">
                        Hora
                      </div>

                      {weekDays.map((day) => {
                        const isToday = isSameDay(day.date, today);

                        return (
                          <div
                            key={day.name}
                            className="flex flex-col items-center justify-center gap-1 pb-3"
                          >
                            <span className="text-[10px] font-medium text-slate-400">
                              {day.name}
                            </span>

                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition ${isToday
                                ? "bg-[#159F9B] text-white shadow-md shadow-teal-500/20"
                                : "text-slate-600"
                                }`}
                            >
                              {day.date.getDate()}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* CUERPO DEL CALENDARIO */}

                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: `${TIME_COLUMN_WIDTH}px repeat(7, minmax(0, 1fr))`,
                      }}
                    >

                      {/* COLUMNA DE HORAS */}

                      <div>
                        {Array.from(
                          { length: END_HOUR - START_HOUR + 1 },
                          (_, index) => START_HOUR + index
                        ).map((hour) => (
                          <div
                            key={hour}
                            className="flex justify-center border-b border-slate-100 pr-2 pt-2 text-[10px] font-medium text-slate-400"
                            style={{ height: `${HOUR_HEIGHT}px` }}
                          >
                            {`${String(hour).padStart(2, "0")}:00`}
                          </div>
                        ))}
                      </div>

                      {/* COLUMNAS DE LOS DÍAS */}

                      {weekDays.map((day, dayIndex) => {
                        const dayAppointments = selectedWeekAppointments.filter(
                          (appointment) => appointment.day === dayIndex
                        );

                        const isToday = isSameDay(day.date, today);

                        return (
                          <div
                            key={day.name}
                            className={`relative border-l border-slate-100 ${isToday ? "bg-teal-50/20" : ""
                              }`}
                            style={{
                              height: `${(END_HOUR - START_HOUR + 1) * HOUR_HEIGHT}px`,
                              backgroundImage:
                                "repeating-linear-gradient(to bottom, transparent 0px, transparent 75px, #EDF1F5 75px, #EDF1F5 76px)",
                            }}
                          >

                            {/* CITAS */}

                            {dayAppointments.map((appointment) => (
                              <AppointmentCard
                                key={appointment.id}
                                appointment={appointment}
                                onClick={setSelectedAppointment}
                              />
                            ))}

                            {/* INDICADOR DE HORA ACTUAL */}

                            {isToday &&
                              today.getHours() >= START_HOUR &&
                              today.getHours() < END_HOUR && (
                                <div
                                  className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                                  style={{
                                    top: `${((today.getHours() * 60 +
                                      today.getMinutes() -
                                      START_HOUR * 60) /
                                      60) *
                                      HOUR_HEIGHT
                                      }px`,
                                  }}
                                >
                                  <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-rose-500" />
                                  <div className="h-[2px] flex-1 bg-rose-400" />
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* LEYENDA DE TRATAMIENTOS */}

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-slate-100 pt-4">

                  {legendItems.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-1.5"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />

                      <span className="text-[10px] text-slate-500">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <p className="text-[10px] text-slate-400">
                    {loading
                      ? "Cargando citas de la semana..."
                      : `Mostrando ${selectedWeekAppointments.length} citas de la semana`}
                  </p>

                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Agenda disponible
                  </span>
                </div>
              </div>

              {/* PANEL LATERAL */}

              <aside className="space-y-4 2xl:col-span-3">

                <UpcomingAppointments
                  upcoming={upcomingAppointments}
                  loading={loading}
                  onSelectAppointment={setSelectedAppointment}
                  onViewAll={() => navigate("/calendar")}
                />

                {/* TARJETA INFORMATIVA */}

                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123B50] to-[#159D99] p-5 text-white shadow-md">

                  <div className="relative z-10">
                    <div className="mb-2 flex items-center gap-2">
                      <Sparkles size={15} />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                        Thiara Arte Dental
                      </span>
                    </div>

                    <h3 className="max-w-[180px] text-lg font-bold leading-snug">
                      Una sonrisa saludable comienza aquí.
                    </h3>

                    <p className="mt-2 max-w-[190px] text-xs leading-relaxed text-white/70">
                      Organiza tus consultas y mantén el seguimiento de cada paciente.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/calendar")}
                      className="mt-4 rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-[#123B50] transition hover:bg-teal-50"
                    >
                      Conocer más
                    </button>
                  </div>

                  <div className="pointer-events-none absolute -bottom-10 -right-8 h-40 w-40 rounded-full border-[20px] border-white/10" />

                  <Stethoscope className="pointer-events-none absolute bottom-4 right-4 h-20 w-20 text-white/15" />
                </div>
              </aside>
            </section>

            {/* PIE DE PÁGINA */}

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-3">
              <p className="text-[10px] text-slate-400">
                © {new Date().getFullYear()} Thiara Arte Dental
              </p>

              <p className="text-[10px] text-slate-400">
                Sistema de administración odontológica
              </p>
            </footer>
          </motion.div>
        </div>
      </main>

      {/* =====================================================
          MODAL DE DETALLE DE CITA
          ===================================================== */}

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <span
                  className="inline-block rounded-full px-3 py-1 text-[10px] font-bold"
                  style={{
                    backgroundColor: selectedAppointment.background,
                    color: selectedAppointment.color,
                  }}
                >
                  {selectedAppointment.status}
                </span>

                <h3 className="mt-3 text-lg font-bold text-[#123B50]">
                  Detalle de la cita
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                aria-label="Cerrar"
              >
                <MoreHorizontal size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4">

              <div className="flex items-center gap-3">
                <Avatar
                  initials={selectedAppointment.initials}
                  size="h-12 w-12"
                />

                <div>
                  <p className="text-sm font-bold text-slate-700">
                    {selectedAppointment.patient}
                  </p>

                  <p className="text-xs text-slate-400">
                    Paciente
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <CalendarDays size={18} className="text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-400">Día</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {DAYS[selectedAppointment.day]}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <Clock size={18} className="text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-400">Horario</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {selectedAppointment.startTime} · {selectedAppointment.duration} minutos
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <Stethoscope size={18} className="text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-400">Tratamiento</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {selectedAppointment.treatment}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <Users size={18} className="text-teal-600" />
                  <div>
                    <p className="text-xs text-slate-400">Odontólogo</p>
                    <p className="text-sm font-semibold text-slate-700">
                      {selectedAppointment.dentist}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="mt-5 w-full rounded-xl bg-[#123B50] py-3 text-sm font-semibold text-white transition hover:bg-[#19536B]"
            >
              Cerrar
            </button>
          </motion.div>
        </div>
      )}

      <GenericModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSave={handleSaveAppointment}
        title="Agendar Nueva Cita"
        saveText="Agendar Cita"
      >
        <AppointmentForm
          patients={dashboardState.patients}
          appointment={newAppt}
          onChange={setNewAppt}
        />
      </GenericModal>
    </div>
  );
};

export default Dashboard;
