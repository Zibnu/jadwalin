import { format } from "date-fns";

export const mapDbTaskToUi = (row) => ({
    ...row,
    task_date: format(new Date(row.start_time), "yyyy-MM-dd"),
    start_time: format(new Date(row.start_time), "HH:mm"),
    end_time: format(new Date(row.end_time), "HH:mm"),
})

export const toIsoTimeStamp = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) {
        return;
    };

    return new Date(`${dateStr}T${timeStr}:00`).toISOString();
}
