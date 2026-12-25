import assert from "node:assert/strict";
import { checkIsOverlap } from "./collisionCheck_myFlow.js";

const existingTasks = [
  {
    id: "task-1",
    title: "Learn English",
    task_date: "2026-12-24",
    start_time: "13:00",
    end_time: "14:00",
  },
];

// 1. 13:30-14:30 harus bentrok dengan 13:00-14:00
const res1 = checkIsOverlap({
  startTime: "13:30",
  endTime: "14:30",
  taskDate: "2026-12-24",
  existingTasks,
});
assert.equal(res1?.id, "task-1", "13:30-14:30 seharusnya bentrok");

// 2. 12:00-15:00 harus bentrok (mengurung jadwal lama)
const res2 = checkIsOverlap({
  startTime: "12:00",
  endTime: "15:00",
  taskDate: "2026-12-24",
  existingTasks,
});
assert.equal(res2?.id, "task-1", "12:00-15:00 seharusnya bentrok");

// 3. 14:00-15:00 tidak bentrok (hanya bersentuhan)
const res3 = checkIsOverlap({
  startTime: "14:00",
  endTime: "15:00",
  taskDate: "2026-12-24",
  existingTasks,
});
assert.equal(res3, null, "14:00-15:00 seharusnya tidak bentrok");

// 4. Edit task itu sendiri tidak bentrok
const res4 = checkIsOverlap({
  startTime: "13:30",
  endTime: "14:30",
  taskDate: "2026-12-24",
  existingTasks,
  editingTaskId: "task-1",
});
assert.equal(res4, null, "Edit task sendiri seharusnya tidak bentrok");

// console.log("Semua 4 tes checkIsOverlap lolos!");

// same time with existing task but different date ( must return null)
const res5 = checkIsOverlap({
  startTime: "13:00",
  endTime: "14:00",
  taskDate: "2026-12-25",
  existingTasks
});
assert.equal(res5, null, "Waktu task nya memang sama tetapi tanggal nya berbeda, so harusnya null")
console.log(res5);

// new end task same with old start time (must be return null)
const res6 = checkIsOverlap({
  startTime: "12:00",
  endTime: "13:00",
  taskDate: "2026-12-24",
  existingTasks,
});

assert.equal(res6, null, "Time yang berdempetan seharusnya tidak termasuk bentrok");
console.log(res6);

const res7 = checkIsOverlap({
  startTime: "14:00",
  endTime: "13:00",
  taskDate: "2026-12-24",
  existingTasks,
});

console.log(res7);