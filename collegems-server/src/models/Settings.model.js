import mongoose from "mongoose";

export const DEFAULT_ACADEMIC_LABELS = Object.freeze({
  semester: "Semester",
  faculty: "Faculty",
  department: "Department",
  course: "Course",
  student: "Student",
  subject: "Subject",
  batch: "Batch",
  section: "Section",
});

export const DEFAULT_CONFIRMATIONS = Object.freeze({
  delete: true,
  publish: true,
  archive: true,
  update: false,
});

const settingsSchema = new mongoose.Schema(
  {
    confirmations: {
      delete: { type: Boolean, default: DEFAULT_CONFIRMATIONS.delete },
      publish: { type: Boolean, default: DEFAULT_CONFIRMATIONS.publish },
      archive: { type: Boolean, default: DEFAULT_CONFIRMATIONS.archive },
      update: { type: Boolean, default: DEFAULT_CONFIRMATIONS.update },
    },
    academicLabels: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({ ...DEFAULT_ACADEMIC_LABELS }),
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

export default mongoose.models.Settings ||
  mongoose.model("Settings", settingsSchema);
