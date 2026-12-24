import { useEffect, useState } from "react";
import { FiPlus, FiSave, FiX } from "react-icons/fi";

function AddEventForm({ editingTask, onAddTask, onUpdateTask, onCancelEdit }) {
    const [taskName, setTaskName] = useState("");
    const [description, setDescription] = useState("");
    const [startTime, setStartTime] = useState("09:00");
    const [endTime, setEndTime] = useState("10:00");

    // Sinkronkan isi form saat user memilih task untuk diedit (atau membatalkan edit)
    useEffect(() => {
        if (editingTask) {
            setTaskName(editingTask.title);
            setDescription(editingTask.description || "");
            setStartTime(editingTask.start_time);
            setEndTime(editingTask.end_time);
        } else {
            setTaskName("");
            setDescription("");
            setStartTime("09:00");
            setEndTime("10:00");
        }
    }, [editingTask]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!taskName.trim()) return;

        if (editingTask) {
            onUpdateTask({
                ...editingTask,
                title: taskName.trim(),
                description: description.trim(),
                start_time: startTime,
                end_time: endTime,
            });
        } else {
            onAddTask({
                title: taskName.trim(),
                description: description.trim(),
                start_time: startTime,
                end_time: endTime,
            });
            setTaskName("");
            setDescription("");
        }
    };

    return (
        <aside className="lg:col-span-3 bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-xl h-fit">
            <div className="mb-5">
                <h2 className="text-lg font-semibold text-white">
                    {editingTask ? "Edit Event" : "Add Event"}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                    {editingTask
                        ? "Ubah detail task lalu simpan"
                        : "Tambahkan task baru ke timeline"}
                </p>
            </div>

            <form 
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
            >
                <div>
                    <label 
                        htmlFor="task-name"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                        >
                            Nama Task
                        </label>

                        <input 
                            type="text"
                            id="task-name"
                            value={taskName}
                            onChange={(e) => setTaskName(e.target.value)}
                            placeholder="Contoh: Mengerjakan Project 2"
                            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                            required
                        />
                </div>

                <div>
                    <label 
                        htmlFor="desc" 
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                        Deskripsi
                    </label>

                    <textarea 
                        id="desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Contoh: Selesaikan tugas terlebih dahulu jangan bermalas malasan"
                        rows={3}
                        className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                    >
                        </textarea>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label 
                            htmlFor="start-time"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                            >
                                Start Time
                        </label>

                        <input 
                            type="time"
                            id="start-time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            required
                        />
                    </div>

                    <div>
                        <label 
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                        htmlFor="end-time"
                        >
                            End Time
                        </label>

                        <input 
                            type="time" 
                            id="end-time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                            required
                        />
                    </div>
                </div>

                <div className="mt-2 flex gap-2">
                    <button 
                        type="submit"
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-xl transition shadow-md cursor-pointer"
                    >
                        {editingTask ? <FiSave className="text-lg" /> : <FiPlus className="text-lg" />}
                        {editingTask ? "Save" : "Add"}
                    </button>

                    {editingTask && (
                        <button
                            type="button"
                            onClick={onCancelEdit}
                            className="flex items-center justify-center gap-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2.5 px-3 rounded-xl transition cursor-pointer"
                        >
                            <FiX className="text-lg" />
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </aside>
    )
}

export default AddEventForm