import { FiCheck, FiClock, FiEdit2, FiTrash2 } from "react-icons/fi";

function TaskCard({
    task,
    category,
    topPx,
    heightPx,
    onToggleComplete,
    onEditTask,
    onDeleteTask,
}) {
    const accentColor = category?.color_hex || "#3b82f6";

    return (
        <div
            className={`absolute left-16 right-2 rounded-xl px-3.5 py-2 border shadow-md flex flex-col justify-between overflow-hidden transition ${
                task.is_completed
                    ? "border-emerald-500/40 bg-emerald-950/40 opacity-75"
                    : "border-slate-700/80 bg-slate-900/90"
            }`}
            style={{
                top:`${topPx}px`,
                height:`${heightPx}px`,
                borderLeftWidth:"4px",
                borderLeftColor: accentColor,
            }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <button
                        type="button"
                        onClick={() => onToggleComplete(task.id)}
                        title={task.is_completed ? "Tandai belum selesai" : "Tandai selesai"}
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer transition ${
                            task.is_completed
                                ? "bg-emerald-500 border-emerald-500 text-slate-950"
                                : "border-slate-500 hover:border-emerald-400"
                        }`}
                    >
                        {task.is_completed && <FiCheck className="text-[11px] stroke-3" />}
                    </button>

                    <h3
                        className={`text-sm font-semibold truncate ${
                            task.is_completed ? "line-through text-slate-400" : "text-white"
                        }`}
                    >
                        {task.title}
                    </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    {category && (
                        <span 
                            className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                            style={{
                                backgroundColor: `${accentColor}22`,
                                color: accentColor,
                            }}
                        >
                            {category.name}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        title="Edit task"
                        className="p-1 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 cursor-pointer transition"
                    >
                        <FiEdit2 className="text-xs" />
                    </button>

                    <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        title="Hapus task"
                        className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 cursor-pointer transition"
                    >
                        <FiTrash2 className="text-xs" />
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-1.5">
                <span className="text-slate-500 text-xs shrink-0">
                    {task.description}
                </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <FiClock className="text-slate-500 shrink-0" />
                <span>
                    {task.start_time} - {task.end_time}
                </span>
            </div>
        </div>
    )
}

export default TaskCard