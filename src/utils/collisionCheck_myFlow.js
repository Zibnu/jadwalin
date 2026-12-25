import { areIntervalsOverlapping } from "date-fns";

/**
 * Mengecek apakah jadwal baru bentrok dengan task lain di tanggal yang sama.
 * Mengembalikan objek task yang bentrok, atau null jika aman.
 */
export function checkIsOverlap({
  startTime,
  endTime,
  taskDate,
  existingTasks,
  editingTaskId = null,
}) {
  const newStart = new Date(`${taskDate}T${startTime}`);
  const newEnd = new Date(`${taskDate}T${endTime}`);

  // Cegah mengembalikan newStart dan newEnd dari date-fns karena menjalankan method sort(a-b)
  if (newStart >= newEnd) return null;

  for (const task of existingTasks) {
    if (task.id === editingTaskId) continue;
    if (task.task_date !== taskDate) continue;

    const existingStart = new Date(`${task.task_date}T${task.start_time}`);
    const existingEnd = new Date(`${task.task_date}T${task.end_time}`);

    const isOverlap = areIntervalsOverlapping(
      { start: newStart, end: newEnd },
      { start: existingStart, end: existingEnd },
    );

    if (isOverlap) return task;
  }

  return null;
}
