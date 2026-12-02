
import React from 'react';

const AppointmentForm = ({
    patients = [],
    appointment,
    onChange
}) => {

    const handleChange = (field, value) => {
        onChange(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <div className="space-y-5">

            {/* PACIENTE */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700">
                    Paciente
                </label>

                <select
                    value={appointment.patientId}
                    onChange={(e) =>
                        handleChange('patientId', e.target.value)
                    }
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500"
                >
                    <option value="">
                        Seleccionar paciente
                    </option>

                    {patients.map(patient => (
                        <option
                            key={patient.id}
                            value={patient.id}
                        >
                            {patient.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* FECHA Y HORA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700">
                        Fecha
                    </label>

                    <input
                        type="date"
                        value={appointment.date}
                        onChange={(e) =>
                            handleChange('date', e.target.value)
                        }
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700">
                        Hora
                    </label>

                    <input
                        type="time"
                        value={appointment.time}
                        onChange={(e) =>
                            handleChange('time', e.target.value)
                        }
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500"
                    />
                </div>

            </div>

            {/* DURACIÓN */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700">
                    Duración
                </label>

                <select
                    value={appointment.durationMinutes || 30}
                    onChange={(e) =>
                        handleChange(
                            'durationMinutes',
                            Number(e.target.value)
                        )
                    }
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500"
                >
                    <option value={15}>15 minutos</option>
                    <option value={30}>30 minutos</option>
                    <option value={45}>45 minutos</option>
                    <option value={60}>1 hora</option>
                    <option value={90}>1 hora y 30 minutos</option>
                    <option value={120}>2 horas</option>
                </select>
            </div>

            {/* MOTIVO */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700">
                    Descripción / Motivo
                </label>

                <textarea
                    value={appointment.description}
                    onChange={(e) =>
                        handleChange('description', e.target.value)
                    }
                    placeholder="Ej. Limpieza, ortodoncia, extracción..."
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 resize-none"
                />
            </div>

        </div>
    );
};

export default AppointmentForm;
