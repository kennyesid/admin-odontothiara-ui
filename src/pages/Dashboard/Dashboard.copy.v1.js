
import React from "react";
import { motion } from "framer-motion";
import {
  Users,
  CalendarDays,
  DollarSign,
  Activity,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ChevronRight,
  MoreHorizontal,
  Stethoscope,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  UserRound,
  Sparkles,
  CalendarCheck,
  TrendingUp,
  Smile,
  Wallet,
} from "lucide-react";

import { defaultPatients, defaultAppointments } from "@/mock/patients";
import { STYLE_ROOT } from "@/styles/styleGeneric";

/**
 * @typedef {Object} DashboardAppointment
 * @property {number} id
 * @property {string} patient
 * @property {string} treatment
 * @property {string} time
 * @property {"Confirmada" | "Pendiente" | "En consulta"} status
 * @property {string} initials
 * @property {string} color
 */

/**
 * @typedef {Object} DashboardPatient
 * @property {number} id
 * @property {string} name
 * @property {string} treatment
 * @property {string} date
 * @property {"Activo" | "Pendiente"} status
 * @property {string} initials
 */

const weeklyData = [
  { day: "Lun", patients: 45, previous: 32 },
  { day: "Mar", patients: 62, previous: 40 },
  { day: "Mié", patients: 54, previous: 46 },
  { day: "Jue", patients: 78, previous: 55 },
  { day: "Vie", patients: 68, previous: 48 },
  { day: "Sáb", patients: 90, previous: 62 },
  { day: "Dom", patients: 35, previous: 25 },
];

const monthlyRevenue = [
  { month: "Ene", value: 45 },
  { month: "Feb", value: 62 },
  { month: "Mar", value: 55 },
  { month: "Abr", value: 78 },
  { month: "May", value: 68 },
  { month: "Jun", value: 90 },
  { month: "Jul", value: 75 },
  { month: "Ago", value: 85 },
  { month: "Sep", value: 72 },
  { month: "Oct", value: 95 },
  { month: "Nov", value: 82 },
  { month: "Dic", value: 100 },
];

/** @type {DashboardAppointment[]} */
const mockAppointments = [
  {
    id: 1,
    patient: "María Fernanda López",
    treatment: "Limpieza dental",
    time: "09:00",
    status: "Confirmada",
    initials: "ML",
    color: "bg-sky-100 text-sky-700",
  },
  {
    id: 2,
    patient: "Carlos Mendoza",
    treatment: "Ortodoncia",
    time: "10:30",
    status: "En consulta",
    initials: "CM",
    color: "bg-violet-100 text-violet-700",
  },
  {
    id: 3,
    patient: "Andrea Rodríguez",
    treatment: "Blanqueamiento",
    time: "11:30",
    status: "Pendiente",
    initials: "AR",
    color: "bg-amber-100 text-amber-700",
  },
  {
    id: 4,
    patient: "Luis Alberto Flores",
    treatment: "Endodoncia",
    time: "14:00",
    status: "Confirmada",
    initials: "LF",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    id: 5,
    patient: "Daniela Vargas",
    treatment: "Control dental",
    time: "15:30",
    status: "Confirmada",
    initials: "DV",
    color: "bg-pink-100 text-pink-700",
  },
];

/** @type {DashboardPatient[]} */
const mockPatients = [
  {
    id: 1,
    name: "Valeria Fernández",
    treatment: "Ortodoncia",
    date: "Hoy, 08:45",
    status: "Activo",
    initials: "VF",
  },
  {
    id: 2,
    name: "Sebastián García",
    treatment: "Limpieza dental",
    date: "Hoy, 08:20",
    status: "Activo",
    initials: "SG",
  },
  {
    id: 3,
    name: "Camila Torres",
    treatment: "Blanqueamiento",
    date: "Ayer, 16:30",
    status: "Pendiente",
    initials: "CT",
  },
  {
    id: 4,
    name: "Gabriel Rojas",
    treatment: "Endodoncia",
    date: "Ayer, 14:15",
    status: "Activo",
    initials: "GR",
  },
];

const treatments = [
  { name: "Ortodoncia", percentage: 35, color: "bg-teal-500", amount: 35 },
  { name: "Limpieza dental", percentage: 25, color: "bg-blue-500", amount: 25 },
  { name: "Estética dental", percentage: 20, color: "bg-violet-500", amount: 20 },
  { name: "Endodoncia", percentage: 12, color: "bg-amber-500", amount: 12 },
  { name: "Otros", percentage: 8, color: "bg-slate-400", amount: 8 },
];

const currency = new Intl.NumberFormat("es-BO", {
  style: "currency",
  currency: "BOB",
  maximumFractionDigits: 0,
});

const getToday = () =>
  new Intl.DateTimeFormat("es-BO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

const statusStyles = {
  Confirmada: "bg-emerald-50 text-emerald-700",
  Pendiente: "bg-amber-50 text-amber-700",
  "En consulta": "bg-blue-50 text-blue-700",
};

/**
 * Tarjeta reutilizable para los indicadores principales.
 */
const StatCard = ({
  title,
  value,
  description,
  percentage,
  icon: Icon,
  iconColor,
  iconBackground,
  positive = true,
}) => (
  <motion.div
    whileHover={{ y: -4 }}
    transition={{ duration: 0.2 }}
    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#123B50] sm:text-3xl">
          {value}
        </h3>
      </div>

      <div className={`rounded-xl p-3 ${iconBackground}`}>
        <Icon size={23} className={iconColor} />
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${positive
          ? "bg-emerald-50 text-emerald-600"
          : "bg-rose-50 text-rose-600"
          }`}
      >
        {positive ? (
          <ArrowUpRight size={13} />
        ) : (
          <ArrowDownRight size={13} />
        )}
        {percentage}
      </span>

      <span className="text-xs text-slate-400">{description}</span>
    </div>
  </motion.div>
);

/**
 * Dashboard principal de Thiara Arte Dental.
 */
const Dashboard = () => {
  const totalPatients = defaultPatients.length;

  const totalVisits = defaultPatients.reduce(
    (acc, patient) => acc + (patient.visits?.length || 0),
    0
  );

  const upcomingAppts = defaultAppointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.date);
    return !Number.isNaN(appointmentDate.getTime()) &&
      appointmentDate > new Date();
  }).length;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F8FA] font-sans">

      {/* ENCABEZADO */}
      <div className={`mb-5 flex flex-shrink-0 flex-col gap-4 border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between md:px-8 ${STYLE_ROOT.roundedPanelMain}`}>

        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Panel de administración
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#123B50] sm:text-3xl">
            ¡Hola! Bienvenido a{" "}
            <span className="text-[#18B6B0]">Thiara Arte Dental</span>
          </h1>

          <p className="mt-1 text-sm capitalize text-slate-500">
            {getToday()} · Aquí tienes el resumen de tu clínica.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            <CalendarDays size={17} />
            Ver agenda
          </button>

          <button className="inline-flex items-center gap-2 rounded-xl bg-[#123B50] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#123B50]/15 transition hover:bg-[#19536B]">
            <Plus size={18} />
            Nuevo paciente
          </button>
        </div>
      </div>

      {/* CONTENIDO */}
      <div className={`flex flex-1 flex-col overflow-hidden border border-slate-100 bg-[#F8FAFC] shadow-sm ${STYLE_ROOT.roundedPanelMain}`}>

        <div className="custom-scrollbar flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-[1600px] space-y-7"
          >

            {/* BIENVENIDA */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#123B50] via-[#16566A] to-[#18AFAE] p-6 text-white shadow-lg sm:p-8">
              <div className="relative z-10 max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                  <Sparkles size={14} />
                  Tu clínica, siempre al día
                </div>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  Cada sonrisa cuenta.
                </h2>

                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">
                  Administra tus pacientes, organiza sus tratamientos y
                  mantén el seguimiento de cada sonrisa desde un solo lugar.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#123B50] transition hover:bg-slate-100">
                    Administrar pacientes
                  </button>

                  <button className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20">
                    Revisar tratamientos
                  </button>
                </div>
              </div>

              <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-36 right-40 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

              <Smile className="pointer-events-none absolute bottom-5 right-8 hidden h-36 w-36 text-white/15 sm:block" />
            </div>

            {/* INDICADORES */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#123B50]">
                    Resumen general
                  </h2>
                  <p className="text-xs text-slate-400">
                    Indicadores principales de la clínica
                  </p>
                </div>

                <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm">
                  Actualizado hoy
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Pacientes registrados"
                  value={totalPatients.toLocaleString("es-BO")}
                  percentage="+12.5%"
                  description="vs. mes anterior"
                  icon={Users}
                  iconColor="text-blue-600"
                  iconBackground="bg-blue-50"
                />

                <StatCard
                  title="Citas próximas"
                  value={upcomingAppts.toString().padStart(2, "0")}
                  percentage="+8.2%"
                  description="vs. mes anterior"
                  icon={CalendarCheck}
                  iconColor="text-teal-600"
                  iconBackground="bg-teal-50"
                />

                <StatCard
                  title="Ingresos del mes"
                  value={currency.format(28500)}
                  percentage="+18.4%"
                  description="vs. mes anterior"
                  icon={Wallet}
                  iconColor="text-violet-600"
                  iconBackground="bg-violet-50"
                />

                <StatCard
                  title="Visitas registradas"
                  value={totalVisits.toLocaleString("es-BO")}
                  percentage="+6.8%"
                  description="vs. mes anterior"
                  icon={Activity}
                  iconColor="text-amber-600"
                  iconBackground="bg-amber-50"
                />
              </div>
            </section>

            {/* GRÁFICAS */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

              {/* ACTIVIDAD SEMANAL */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#123B50]">
                      Actividad de pacientes
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Seguimiento de pacientes durante la semana
                    </p>
                  </div>

                  <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500">
                    Esta semana
                  </button>
                </div>

                <div className="mt-7 flex items-end justify-between gap-2">
                  {weeklyData.map((item) => (
                    <div
                      key={item.day}
                      className="flex flex-1 flex-col items-center gap-3"
                    >
                      <div className="flex h-40 w-full items-end justify-center gap-1.5">
                        <div
                          className="w-2/5 max-w-8 rounded-t-md bg-[#DCEFED] transition-all"
                          style={{ height: `${item.previous}%` }}
                        />

                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${item.patients}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          className="w-2/5 max-w-8 rounded-t-md bg-gradient-to-t from-[#159A9A] to-[#35C9BF]"
                        />
                      </div>

                      <span className="text-xs font-medium text-slate-400">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-5 border-t border-slate-100 pt-4">
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#18B6B0]" />
                    Esta semana
                  </span>

                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#DCEFED]" />
                    Semana anterior
                  </span>
                </div>
              </div>

              {/* TRATAMIENTOS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="font-bold text-[#123B50]">
                    Tratamientos
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Distribución de servicios
                  </p>
                </div>

                <div className="my-7 flex items-center justify-center">
                  <div
                    className="relative flex h-40 w-40 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(
                        #14B8A6 0% 35%,
                        #3B82F6 35% 60%,
                        #8B5CF6 60% 80%,
                        #F59E0B 80% 92%,
                        #94A3B8 92% 100%
                      )`,
                    }}
                  >
                    <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-3xl font-extrabold text-[#123B50]">
                        100%
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Distribución
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {treatments.map((treatment) => (
                    <div
                      key={treatment.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${treatment.color}`}
                        />
                        <span className="text-xs text-slate-600">
                          {treatment.name}
                        </span>
                      </div>

                      <span className="text-xs font-bold text-[#123B50]">
                        {treatment.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* INGRESOS */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#123B50]">
                    Resumen financiero
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Evolución de ingresos durante el año
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-400">Ingresos acumulados</p>
                  <p className="text-xl font-extrabold text-[#123B50]">
                    {currency.format(285000)}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex h-44 items-end gap-2 sm:gap-4">
                {monthlyRevenue.map((item, index) => (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${item.value}%` }}
                      transition={{ duration: 0.7, delay: index * 0.04 }}
                      className={`w-full max-w-12 rounded-t-lg transition-colors ${index === 9
                        ? "bg-gradient-to-t from-[#118F91] to-[#34C9BB]"
                        : "bg-[#D9F0EE] hover:bg-[#9ADBD5]"
                        }`}
                    />

                    <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* AGENDA Y PACIENTES */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

              {/* AGENDA */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-3">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#123B50]">
                      Agenda de consultas
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Próximas citas programadas
                    </p>
                  </div>

                  <button className="flex items-center gap-1 text-xs font-bold text-[#18AFAE] hover:text-[#123B50]">
                    Ver agenda <ChevronRight size={15} />
                  </button>
                </div>

                <div className="space-y-3">
                  {mockAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-teal-100 hover:bg-teal-50/30 sm:flex-nowrap"
                    >
                      <div className="flex min-w-[60px] flex-col items-center">
                        <Clock size={15} className="mb-1 text-[#18B6B0]" />
                        <span className="text-sm font-bold text-[#123B50]">
                          {appointment.time}
                        </span>
                      </div>

                      <div className="hidden h-10 w-px bg-slate-100 sm:block" />

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${appointment.color}`}
                      >
                        {appointment.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-700">
                          {appointment.patient}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {appointment.treatment}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold ${statusStyles[appointment.status]}`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ÚLTIMOS PACIENTES */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#123B50]">
                      Pacientes recientes
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Últimos registros de pacientes
                    </p>
                  </div>

                  <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100">
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  {mockPatients.map((patient) => (
                    <div
                      key={patient.id}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4F5F3] text-xs font-bold text-[#168D8C]">
                        {patient.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-700">
                          {patient.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {patient.treatment} · {patient.date}
                        </p>
                      </div>

                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${patient.status === "Activo"
                          ? "bg-emerald-500"
                          : "bg-amber-400"
                          }`}
                        title={patient.status}
                      />
                    </div>
                  ))}
                </div>

                <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-xs font-bold text-[#123B50] transition hover:border-teal-300 hover:bg-teal-50">
                  Ver todos los pacientes
                  <ChevronRight size={15} />
                </button>
              </div>
            </section>

            {/* PIE DE DASHBOARD */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-4">
              <p className="text-xs text-slate-400">
                © {new Date().getFullYear()} Thiara Arte Dental · Panel administrativo
              </p>

              <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
                <CheckCircle2 size={14} />
                Sistema operativo
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;



// import React from 'react';
// import { useSelector, useDispatch } from 'react-redux';
// import { increment, decrement, incrementByAmount } from '@/features/counter/counterSlice';
// import { motion } from 'framer-motion';
// import { Users, FileText, Calendar as CalIcon } from 'lucide-react';
// import { defaultPatients, defaultAppointments } from '@/mock/patients';
// import { STYLE_ROOT } from '@/styles/styleGeneric';

// const Dashboard = () => {
//   const totalPatients = defaultPatients.length;
//   const totalVisits = defaultPatients.reduce((acc, p) => acc + p.visits.length, 0);
//   const upcomingAppts = defaultAppointments.filter(appt => new Date(appt.date) > new Date()).length;

//   const count = useSelector((state) => state.counter.value);
//   const dispatch = useDispatch();

//   return (
//     <div className="h-full w-full font-sans flex flex-col overflow-hidden">
//       <div className="flex flex-col h-full overflow-hidden">
//         <div className={`mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 md:p-3 md:px-12 shadow-sm border border-slate-100 flex-shrink-0 ${STYLE_ROOT.roundedPanelMain}`}>
//           <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#052a3d] tracking-tight transition-all duration-300">
//             Bienvenido a <span className="text-[#19d1e6]">Thiara Arte Dental</span>
//           </h1>
//         </div>
//         <div className={`bg-white shadow-sm border border-slate-100 flex flex-col flex-1 overflow-hidden ${STYLE_ROOT.roundedPanelMain}`}>
//           <div className="flex-1 overflow-y-auto p-8 md:px-12 custom-scrollbar">
//             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 sm:space-y-8 w-full">
//               <div className="text-center">
//                 <p className="text-gray-600 text-sm sm:text-base">Tu sistema todo-en-uno para odontología. ¡Sonríe mientras organizas!</p>
//               </div>
//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
//                 <motion.div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-4 sm:p-6 shadow-xl text-center"
//                   whileHover={{ y: -5 }}>
//                   <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-500 mx-auto mb-3 sm:mb-4" />
//                   <h3 className="text-lg sm:text-xl font-bold mb-2 text-sm sm:text-base">Pacientes Totales</h3>
//                   <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalPatients}</p>
//                 </motion.div>

//                 <motion.div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-4 sm:p-6 shadow-xl text-center"
//                   whileHover={{ y: -5 }}>
//                   <FileText className="w-10 h-10 sm:w-12 sm:h-12 text-green-500 mx-auto mb-3 sm:mb-4" />
//                   <h3 className="text-lg sm:text-xl font-bold mb-2 text-sm sm:text-base">Visitas Registradas</h3>
//                   <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalVisits}</p>
//                 </motion.div>

//                 <motion.div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-4 sm:p-6 shadow-xl text-center"
//                   whileHover={{ y: -5 }}>
//                   <CalIcon className="w-10 h-10 sm:w-12 sm:h-12 text-purple-500 mx-auto mb-3 sm:mb-4" />
//                   <h3 className="text-lg sm:text-xl font-bold mb-2 text-sm sm:text-base">Citas Próximas</h3>
//                   <p className="text-2xl sm:text-3xl font-bold text-gray-900">{upcomingAppts}</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;