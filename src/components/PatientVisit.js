import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, User, FileText, Save } from "lucide-react";
import DentalChart from "./DentalChart/DentalChart";
import ButtonGeneric from "./Common/Button/ButtonGeneric";
import { getAllPatients } from "@/services";
import {
  DENTAL_FINDINGS,
} from "@/constants/DentalConstants";
import { saveOdontogram } from "@/services/visit/OdontogramService";

const now = new Date();
const offset = now.getTimezoneOffset() * 60000;
const localISOTime = new Date(now - offset).toISOString().slice(0, 16);

const initialFormData = {
  patientId: "",
  date: localISOTime,
  preObservations: "",
  postObservations: "",
  teethMarks: {},
};

const PatientVisit = ({ onSaveVisit, patient }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [patients, setPatients] = useState(patient);
  const [selectedFinding, setSelectedFinding] = useState("CARIES");
  const [saving, setSaving] = useState(false);

  const handleMarkTooth = (toothNum, marks) => {
    setFormData((prev) => ({
      ...prev,
      teethMarks: { ...prev.teethMarks, [toothNum]: marks },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const asdasd = "";
    // if (!formData.patientId) {
    //   return;
    // }

    // if (!dentistId) {
    //   console.error("No se encontró el odontólogo autenticado");
    //   return;
    // }

    try {
      setSaving(true);

      const result = await saveOdontogram({
        patientId: Number(formData.patientId),
        // dentistId: Number(dentistId),
        dentistId: 1,
        visitDate: new Date(formData.date).toISOString(),
        preObservations: formData.preObservations,
        postObservations: formData.postObservations,
        teethMarks: formData.teethMarks,
      });

      if (result.code !== 200) {
        throw new Error(result.message);
      }

      alert('asdasd');
      onSaveVisit?.(result.content);

      setFormData({
        ...initialFormData,
        date: localISOTime,
      });

      setSelectedFinding("CARIES");

    } catch (error) {
      console.error("Error registrando visita:", error);
      // Aquí puedes utilizar tu CustomNotification o sistema de notificaciones.
    } finally {
      setSaving(false);
    }
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   onSaveVisit(formData);
  //   setFormData({
  //     patientName: "",
  //     date: localISOTime,
  //     preObservations: "",
  //     postObservations: "",
  //     teethMarks: {},
  //   });
  // };

  const handleChange = (field, value) => {
    if (typeof setFormData === 'function') {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const formatToLocalDatetime = (dateValue) => {
    if (!dateValue) return '';
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return '';

      const offset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - offset).toISOString().slice(0, 16);
      return localISOTime;
    } catch (e) {
      return '';
    }
  };

  const labelStyle = "block text-xs font-semibold text-slate-500  tracking-wider mb-1 ml-1";
  const inputStyle = `w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-700 placeholder:text-slate-400`;
  const cardStyle = "p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow";

  useEffect(() => {
    const loadPatients = async () => {
      const data = await getAllPatients();
      setPatients(data[0]);
    };
    loadPatients();
  }, []);

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className={labelStyle}>
            Nombre del Paciente
          </label>
          {/* <select
            value={formData.patientId}
            onChange={(e) => handleChange("patientId", e.target.value)}
            className={`${inputStyle} pl-10 appearance-none cursor-pointer`}
            required
          >
            <option value="" disabled>
              Seleccione un paciente
            </option>

            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name}
              </option>
            ))}
          </select> */}

        </div>

        <div className="space-y-2">
          <label className={labelStyle}>
            Fecha y Hora
          </label>
          <div className="relative">
            <input
              type="datetime-local"
              value={formData?.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className={inputStyle}
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-2 mt-2">
        <label className={labelStyle}>
          Observaciones Antes
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 text-slate-400" size={18} />
          <textarea
            value={formData?.preObservations || ''}
            onChange={(e) => handleChange('preObservations', e.target.value)}
            rows={4}
            placeholder="Describe detalladamente el estado inicial o motivo de la consulta..."
            className={inputStyle + " pl-10 "}
          />
        </div>
      </div>

      <div className="mt-6">
        <label className={labelStyle}>
          Seleccione el hallazgo odontológico
        </label>

        <div className="flex flex-wrap gap-3 mt-2">
          {DENTAL_FINDINGS.map((finding) => (
            <button
              key={finding.value}
              type="button"
              onClick={() => setSelectedFinding(finding.value)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${selectedFinding === finding.value
                ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                : "border-slate-200 bg-white"
                }`}
            >
              <span
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: finding.color }}
              />

              <span className="text-sm font-medium text-slate-700">
                {finding.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <DentalChart
        onMarkTooth={handleMarkTooth}
        markedTeeth={formData.teethMarks}
        selectedFinding={selectedFinding}
      />

      <ButtonGeneric
        variant="primary"
        className="mt-4"
        disabled={saving}
      >
        <Save className="w-5 h-5" />
        {saving ? "Guardando..." : "Guardar Visita"}
      </ButtonGeneric>

    </motion.form >
  );
};

export default PatientVisit;
