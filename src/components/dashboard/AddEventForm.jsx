import { useState } from "react"
import { FiPlus } from "react-icons/fi";

function AddEventForm() {
    const [taskName, setTaskName] = useState("");
    const [startTime, setStartTime] = useState("07:00");
    const [endTime, setEndTime] = useState("19:00");


    return (
        <aside className="lg:col-span-3 bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-xl h-fit">
            <div className="mb-5">
                <h2 className="text-lg font-semibold text-white">Add Event</h2>
                <p className="text-xs text-slate-400 mt-1">Form UI untuk menambahkan event</p>
            </div>

            <form 
                onSubmit={(e) => e.preventDefault()}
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
                        />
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
                        />
                    </div>
                </div>

                <button 
                    type="submit"
                    className="mt-2 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-xl transition shadow-md cursor-pointer"
                >
                    <FiPlus className="text-lg"/>
                    Add
                </button>
            </form>
        </aside>
    )
}

export default AddEventForm