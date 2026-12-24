import { format } from 'date-fns';
import TaskCard from "./TaskCard.jsx"

const timeToMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
}

const START_HOUR = 6;
const END_HOUR = 23;
const HOUR_HEIGHT = 64;

const HOURS = Array.from(
    { length: END_HOUR - START_HOUR + 1},
    (_, index) => START_HOUR + index
);

function TimelineSchedule({
    tasks,
    categories,
    selectedDate,
    onToggleComplete,
    onEditTask,
    onDeleteTask,
}) {

    return (
        <section
            className='lg:col-span-6 bg-slate-800/70 border border-slate-700/80 rounded-2xl p-5 flex flex-col'
        >
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                        Timeline Schedule
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Menampilkan {tasks.length} task pada{" "}
                        {format(selectedDate, "d MMM yyyy")}
                    </p>
                </div>
            </div>

            <div className="relative overflow-y-auto max-h-170 pr-2">
                <div 
                    style={{ height: `${HOURS.length * HOUR_HEIGHT}px`}}
                    className="relative"
                >
                    {HOURS.map((hour, index) => (
                        <div 
                            key={hour}
                            className="absolute left-0 right-0 flex items-start"
                            style={{
                                top: `${index * HOUR_HEIGHT}px`,
                                height: `${HOUR_HEIGHT}px`
                            }}
                        >
                            <span className="w-14 text-xs font-mono text-slate-500 -mt-2 select-none">
                                {String(hour).padStart(2, "0")}:00
                            </span>
                            <div className="flex-1 border-t border-slate-700/60 h-full" />
                        </div>
                    ))}

                    {tasks.map((task) => {
                        const startMins = timeToMinutes(task.start_time);
                        const endMins = timeToMinutes(task.end_time);
                        const gridStartMins = START_HOUR * 60;

                        const topPx = ((startMins - gridStartMins) / 60) * HOUR_HEIGHT;
                        const heightPx = Math.max(((endMins - startMins) / 60) * HOUR_HEIGHT, 40)

                        const category = categories.find((item) => item.id === task.category_id);

                        return (
                            <TaskCard
                                key={task.id}
                                topPx={topPx}
                                heightPx={heightPx}
                                category={category}
                                task={task}
                                onToggleComplete={onToggleComplete}
                                onEditTask={onEditTask}
                                onDeleteTask={onDeleteTask}
                            />
                        )
                    })}
                </div>

                {tasks.length === 0 && (
                    <div className="text-center py-8 text-sm text-slate-500">
                        Belum ada task untuk tanggal dan kategori ini.
                    </div>
                )}
            </div>
        </section>
    )
}

export default TimelineSchedule