import { areIntervalsOverlapping } from "date-fns";
import toast from "react-hot-toast";
import { IoIosWarning } from "react-icons/io";

const validateTaskTime = (newTask, existingTask) => {
    const newStart = new Date(`${newTask.date}T${newTask.start_time}`);
    const newEnd = new Date(`${newTask.date}T${newTask.end_time}`);

    for (const task of existingTask) {
        const existingStart = new Date(`${task.task_date}T${task.start_time}`);
        const existingEnd = new Date(`${task.date}T${task.end_time}`);

        const isOverlap = areIntervalsOverlapping(
            { start: newStart, end: newEnd},
            { start: existingStart, end: existingEnd},
        )

        if(isOverlap) {
            toast.error(`Bentrok! Jam ${newTask.start_time} - ${newTask.end_time} bertabrakan dengan task "${task.title}"`, {
                icon: IoIosWarning,
            });
            return false;
        }
    }

    return true;
}

export default validateTaskTime;