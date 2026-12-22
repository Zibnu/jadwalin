import { FiClock } from "react-icons/fi";

function TaskCard({task, category, topPx, heightPx}) {
    const accentColor = category?.color_hex || "#3b82f6";

    return (
        <div
            className="absolute left-16 right-2 rounded-xl px-3.5 py-2 border border-slate-700/80 bg-slate-900/90 shadow-md flex flex-col justify-between overflow-hidden"
            style={{
                top:`${topPx}px`,
                height:`${heightPx}px`,
                borderLeftWidth:"4px",
                borderLeftColor: accentColor,
            }}
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-white truncate">
                    {task.title}
                </h3>
                {category && (
                    <span 
                        className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full shrink-0"
                        style={{
                            backgroundColor: `${accentColor}22`,
                            color: accentColor,
                        }}
                    >
                        {category.name}
                    </span>
                )}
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