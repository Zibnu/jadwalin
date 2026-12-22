import { format, isToday, isTomorrow } from 'date-fns';
import { FiCalendar, FiChevronRight, FiChevronLeft } from 'react-icons/fi';

function DashboardHeader({selectedDate, onPrevDay, onNextDay, onResetToday}) {

    const getHeaderTitle = (date) => {
        if(isToday(date)) return "Today";
        if(isTomorrow(date)) return "Tomorrow";
        return format(date, "EEEE");
    };

    return (
        <header
        className='border-b border-slate-800 bg-slate-900/90 backdrop-blur px-6 py-4 flex items-center justify-between'
        >
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <FiCalendar className='text-blue-400 text-xl' />
                    <span className="text-sm font-semibold tracking-wide text-slate-400 uppercase">
                        Jadwalin
                    </span>
                </div>

                <div className="h-6 w-px bg-slate-800" />

                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-white">
                        {getHeaderTitle(selectedDate)}
                    </h1>
                    <span className="text-sm text-slate-400">
                        {format(selectedDate, "d MMM yyyy")}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {!isToday(selectedDate) && (
                    <button 
                        type='button'
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                        onClick={onResetToday}
                        >
                            Back to Today
                        </button>
                )}

                <button 
                    type="button"
                    onClick={onPrevDay}
                    aria-label='Previous Day'
                    className='p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition'
                >
                        <FiChevronLeft className='text-lg'/>
                </button>

                <button 
                    type="button"
                    onClick={onNextDay}
                    aria-label='Next Day'
                    className='p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition flex items-center gap-1'
                >
                    <span className="text-xs font-medium hidden sm:inline pl-1">
                        {isToday(selectedDate) ? "Tomorrow" : "Next"}
                    </span>
                    <FiChevronRight className='text-lg'/>
                </button>
            </div>
        </header>
    )
}

export default DashboardHeader