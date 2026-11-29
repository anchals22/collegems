import Settings, {
  DEFAULT_ACADEMIC_LABELS,
  DEFAULT_CONFIRMATIONS,
} from "../models/Settings.model.js";

const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({
      confirmations: { ...DEFAULT_CONFIRMATIONS },
      academicLabels: { ...DEFAULT_ACADEMIC_LABELS },
    });
  }
  return settings;
};

const validateSettings = ({ confirmations, academicLabels }) => {
  const errors = [];

  if (confirmations !== undefined) {
    if (!confirmations || typeof confirmations !== "object" || Array.isArray(confirmations)) {
      errors.push("Confirmations must be an object.");
    } else {
      for (const [field, value] of Object.entries(confirmations)) {
        if (!Object.hasOwn(DEFAULT_CONFIRMATIONS, field)) {
          errors.push(`Unknown confirmation setting: ${field}.`);
        } else if (typeof value !== "boolean") {
          errors.push(`${field} must be a boolean value.`);
        }
      }
    }
  }

  if (academicLabels !== undefined) {
    if (!academicLabels || typeof academicLabels !== "object" || Array.isArray(academicLabels)) {
      errors.push("Academic labels must be an object.");
    } else {
      for (const [field, value] of Object.entries(academicLabels)) {
        if (typeof value !== "string" || !value.trim()) {
          errors.push(`${field} must be a non-empty string.`);
        } else if (value.trim().length > 50) {
          errors.push(`${field} must be no more than 50 characters.`);
        }
      }
    }
  }

  return errors;
};

export const getSettings = async (_req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    console.error("Error getting settings:", error);
    res.status(500).json({ success: false, message: "Failed to get settings." });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { confirmations, academicLabels } = req.body || {};
    if (confirmations === undefined && academicLabels === undefined) {
      return res.status(400).json({
        success: false,
        message: "Nothing to update.",
      });
    }

    const validationErrors = validateSettings({ confirmations, academicLabels });
    if (validationErrors.length) {
      return res.status(400).json({
        success: false,
        message: "Settings validation failed.",
        details: validationErrors,
      });
    }

    const settings = await getOrCreateSettings();
    if (confirmations !== undefined) {
      settings.confirmations = {
        ...settings.confirmations,
        ...confirmations,
      };
    }
    if (academicLabels !== undefined) {
      settings.academicLabels = {
        ...settings.academicLabels,
        ...Object.fromEntries(
          Object.entries(academicLabels).map(([field, value]) => [field, value.trim()]),
        ),
      };
    }
    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: "Settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Error updating settings:", error);
    res.status(500).json({ success: false, message: "Failed to update settings." });
  }
};
