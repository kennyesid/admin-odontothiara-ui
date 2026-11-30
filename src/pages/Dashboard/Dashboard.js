
import React, { useMemo, useState } from "react";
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
  TrendingUp,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import { STYLE_ROOT } from "@/styles/styleGeneric";
import ButtonGeneric from "@/components/Common/Button/ButtonGeneric";

/* =========================================================
   TIPOS Y CONFIGURACIÓN
   ========================================================= */

/**
 * @typedef {Object} Appointment
 * @property {number} id
 * @property {number} day
 * @property {string} patient
 * @property {string} treatment
 * @property {string} dentist
 * @property {string} startTime
 * @property {number} duration
 * @property {"Confirmada" | "Pendiente" | "En consulta"} status
 * @property {string} color
 * @property {string} background
 * @property {string} border
 * @property {string} initials
 */

/**
 * @typedef {Object} Dentist
 * @property {number} id
 * @property {string} name
 * @property {string} specialty
 * @property {number} rating
 * @property {string} initials
 * @property {string} color
 */

/**
 * @typedef {Object} Metric
 * @property {string} title
 * @property {string} value
 * @property {string} percentage
 * @property {string} description
 * @property {React.ElementType} icon
 * @property {string} color
 * @property {string} background
 * @property {number[]} chart
 */

/* =========================================================
   DATOS FICTICIOS
   ========================================================= */

/** @type {Appointment[]} */
const appointments = [
  {
    id: 1,
    day: 0,
    patient: "Emma Wilson",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "09:00",
    duration: 60,
    status: "Confirmada",
    color: "#168F8A",
    background: "#E0F5F2",
    border: "#B7E9E2",
    initials: "EW",
  },
  {
    id: 2,
    day: 0,
    patient: "Michael Brown",
    treatment: "Extracción dental",
    dentist: "Dra. Sarah Johnson",
    startTime: "11:00",
    duration: 60,
    status: "Confirmada",
    color: "#B7791F",
    background: "#FFF2D9",
    border: "#F8DFA8",
    initials: "MB",
  },
  {
    id: 3,
    day: 0,
    patient: "Sophia Davis",
    treatment: "Ortodoncia",
    dentist: "Dr. Michael Lee",
    startTime: "14:00",
    duration: 90,
    status: "Pendiente",
    color: "#805AD5",
    background: "#F0EAFE",
    border: "#DED0FC",
    initials: "SD",
  },
  {
    id: 4,
    day: 1,
    patient: "James Taylor",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "10:30",
    duration: 60,
    status: "Confirmada",
    color: "#168F8A",
    background: "#E0F5F2",
    border: "#B7E9E2",
    initials: "JT",
  },
  {
    id: 5,
    day: 1,
    patient: "Olivia Martinez",
    treatment: "Endodoncia",
    dentist: "Dra. Sarah Johnson",
    startTime: "13:00",
    duration: 90,
    status: "Confirmada",
    color: "#D65D76",
    background: "#FCE8ED",
    border: "#F7C6D2",
    initials: "OM",
  },
  {
    id: 6,
    day: 1,
    patient: "Daniel Anderson",
    treatment: "Blanqueamiento",
    dentist: "Dr. Michael Lee",
    startTime: "15:30",
    duration: 60,
    status: "Pendiente",
    color: "#3182CE",
    background: "#E3F1FD",
    border: "#BBDCF9",
    initials: "DA",
  },
  {
    id: 7,
    day: 2,
    patient: "William Thomas",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "09:30",
    duration: 60,
    status: "Confirmada",
    color: "#168F8A",
    background: "#E0F5F2",
    border: "#B7E9E2",
    initials: "WT",
  },
  {
    id: 8,
    day: 2,
    patient: "Ava Johnson",
    treatment: "Obturación dental",
    dentist: "Dra. Sarah Johnson",
    startTime: "12:00",
    duration: 60,
    status: "En consulta",
    color: "#4C956C",
    background: "#E7F5E9",
    border: "#C7E9CE",
    initials: "AJ",
  },
  {
    id: 9,
    day: 2,
    patient: "Benjamin Lee",
    treatment: "Ortodoncia",
    dentist: "Dr. Michael Lee",
    startTime: "16:00",
    duration: 90,
    status: "Pendiente",
    color: "#805AD5",
    background: "#F0EAFE",
    border: "#DED0FC",
    initials: "BL",
  },
  {
    id: 10,
    day: 3,
    patient: "Charlotte White",
    treatment: "Endodoncia",
    dentist: "Dra. Sarah Johnson",
    startTime: "10:00",
    duration: 90,
    status: "Confirmada",
    color: "#B7791F",
    background: "#FFF2D9",
    border: "#F8DFA8",
    initials: "CW",
  },
  {
    id: 11,
    day: 3,
    patient: "Henry Clark",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "14:00",
    duration: 60,
    status: "Confirmada",
    color: "#3182CE",
    background: "#E3F1FD",
    border: "#BBDCF9",
    initials: "HC",
  },
  {
    id: 12,
    day: 4,
    patient: "Amelia Wright",
    treatment: "Blanqueamiento",
    dentist: "Dr. Michael Lee",
    startTime: "09:00",
    duration: 60,
    status: "Confirmada",
    color: "#168F8A",
    background: "#E0F5F2",
    border: "#B7E9E2",
    initials: "AW",
  },
  {
    id: 13,
    day: 4,
    patient: "Ethan Harris",
    treatment: "Extracción dental",
    dentist: "Dra. Sarah Johnson",
    startTime: "13:30",
    duration: 60,
    status: "Pendiente",
    color: "#D65D76",
    background: "#FCE8ED",
    border: "#F7C6D2",
    initials: "EH",
  },
  {
    id: 14,
    day: 4,
    patient: "Mia Lewis",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "16:30",
    duration: 60,
    status: "Confirmada",
    color: "#4C956C",
    background: "#E7F5E9",
    border: "#C7E9CE",
    initials: "ML",
  },
  {
    id: 15,
    day: 5,
    patient: "Lucas Martin",
    treatment: "Limpieza dental",
    dentist: "Dr. Alex Morgan",
    startTime: "10:30",
    duration: 60,
    status: "Confirmada",
    color: "#B7791F",
    background: "#FFF2D9",
    border: "#F8DFA8",
    initials: "LM",
  },
];

/** @type {Dentist[]} */
const dentists = [
  {
    id: 1,
    name: "Dr. Alex Morgan",
    specialty: "Odontología general",
    rating: 4.9,
    initials: "AM",
    color: "bg-sky-100 text-sky-700",
  },
  {
    id: 2,
    name: "Dra. Sarah Johnson",
    specialty: "Ortodoncia",
    rating: 4.8,
    initials: "SJ",
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: 3,
    name: "Dr. Michael Lee",
    specialty: "Cirugía oral",
    rating: 4.7,
    initials: "ML",
    color: "bg-amber-100 text-amber-700",
  },
  {
    id: 4,
    name: "Dra. Emily Davis",
    specialty: "Odontopediatría",
    rating: 4.9,
    initials: "ED",
    color: "bg-violet-100 text-violet-700",
  },
];

const metrics = [
  {
    title: "Total de citas",
    value: "128",
    percentage: "+18%",
    description: "vs. semana anterior",
    icon: CalendarDays,
    color: "text-teal-600",
    background: "bg-teal-50",
    chart: [25, 38, 32, 55, 48, 70, 90],
  },
  {
    title: "Nuevos pacientes",
    value: "34",
    percentage: "+12%",
    description: "vs. mes anterior",
    icon: Users,
    color: "text-blue-600",
    background: "bg-blue-50",
    chart: [25, 35, 28, 48, 42, 65, 85],
  },
  {
    title: "Ingresos",
    value: "Bs 12.680",
    percentage: "+22%",
    description: "vs. mes anterior",
    icon: DollarSign,
    color: "text-emerald-600",
    background: "bg-emerald-50",
    chart: [20, 30, 25, 55, 45, 70, 95],
  },
  {
    title: "Tratamientos",
    value: "76",
    percentage: "+15%",
    description: "vs. mes anterior",
    icon: Activity,
    color: "text-violet-600",
    background: "bg-violet-50",
    chart: [20, 35, 28, 50, 42, 65, 90],
  },
];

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
  const top =
    ((getMinutes(appointment.startTime) - START_HOUR * 60) / 60) *
    HOUR_HEIGHT;

  const height = (appointment.duration / 60) * HOUR_HEIGHT;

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
const TopDentists = () => (
  <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-sm font-bold text-[#123B50]">
        Mejores odontólogos
      </h3>

      <button className="text-xs font-semibold text-teal-600 hover:text-teal-800">
        Ver todos
      </button>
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
const UpcomingAppointments = ({ onSelectAppointment }) => {
  const upcoming = appointments
    .filter((appointment) => appointment.day >= 0)
    .slice(0, 4);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#123B50]">
          Próximas citas
        </h3>

        <button className="text-xs font-semibold text-teal-600 hover:text-teal-800">
          Ver todas
        </button>
      </div>

      <div className="space-y-4">
        {upcoming.map((appointment) => (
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
                {DAYS[appointment.day]} · {appointment.startTime}
              </p>
            </div>

            <CalendarCheck
              size={17}
              className="shrink-0 text-teal-500"
            />
          </button>
        ))}
      </div>
    </section>
  );
};

/* =========================================================
   DASHBOARD PRINCIPAL
   ========================================================= */

const Dashboard = () => {
  const [currentWeek, setCurrentWeek] = useState(() => getMonday(new Date()));

  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [search, setSearch] = useState("");

  const today = new Date();

  const weekDays = useMemo(
    () =>
      DAYS.map((name, index) => ({
        name,
        date: addDays(currentWeek, index),
      })),
    [currentWeek]
  );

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

  const selectedWeekAppointments = appointments.filter((appointment) => {
    if (!search.trim()) return true;

    const value = search.toLowerCase();

    return (
      appointment.patient.toLowerCase().includes(value) ||
      appointment.treatment.toLowerCase().includes(value) ||
      appointment.dentist.toLowerCase().includes(value)
    );
  });

  const weekLabel = formatMonth(currentWeek);

  const totalWeekAppointments = appointments.length;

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
            className="relative rounded-xl border border-slate-100 p-2.5 text-slate-500 transition hover:bg-slate-50"
            aria-label="Notificaciones"
          >
            <Bell size={19} />

            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
              3
            </span>
          </button>

          {/* <button
            type="button"
            className="flex items-center gap-2 rounded-xl bg-[#E66B2E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#D95C21]"
          >
            <Plus size={16} />
            Nueva cita
          </button> */}
          <ButtonGeneric
            type="button"
            variant="buttonFormBlueBlack"
            onClick={() => {
              if (step === 1 && !validateStepOne()) return;
              setStep(prev => prev + 1);
            }}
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

                  {[
                    { name: "Limpieza", color: "#5CCBC4" },
                    { name: "Extracción", color: "#F18491" },
                    { name: "Endodoncia", color: "#F4CA75" },
                    { name: "Ortodoncia", color: "#B49AEF" },
                    { name: "Blanqueamiento", color: "#75BCEB" },
                    { name: "Obturación", color: "#A9D9A1" },
                  ].map((item) => (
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
                    Mostrando {selectedWeekAppointments.length} citas de ejemplo
                  </p>

                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Agenda disponible
                  </span>
                </div>
              </div>

              {/* PANEL LATERAL */}

              <aside className="space-y-4 2xl:col-span-3">

                <TopDentists
                />

                <UpcomingAppointments
                  onSelectAppointment={setSelectedAppointment}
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
    </div>
  );
};

export default Dashboard;
